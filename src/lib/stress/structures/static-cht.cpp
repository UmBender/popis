#include "test.h"
#include "structures/static-cht.cpp"
using ll = long long;

// every query and every piece boundary against the maximum over all lines
void run(int n, ll maxK, ll maxM, ll maxX) {
    vector<pair<ll, ll>> lines(n);
    for (auto &[k, m] : lines) k = test::rnd(-maxK, maxK), m = test::rnd(-maxM, maxM);
    StaticCht cht(lines);
    const auto &pieces = cht.pieces();
    CHECK_EQ(pieces.empty(), lines.empty());
    if (!n) return;
    auto best = [&](ll x) {
        ll v = LLONG_MIN;
        for (auto [k, m] : lines) v = max(v, k * x + m);
        return v;
    };
    CHECK_EQ(pieces[0].from, LLONG_MIN);
    vector<ll> xs{-maxX, -1, 0, 1, maxX};
    for (int q = 0; q < 40; q++) xs.push_back(test::rnd(-maxX, maxX));
    for (size_t i = 1; i < pieces.size(); i++) {
        CHECK(pieces[i - 1].from < pieces[i].from);
        CHECK(pieces[i - 1].k < pieces[i].k);
        for (ll x : {pieces[i].from - 1, pieces[i].from})
            if (-maxX <= x && x <= maxX) xs.push_back(x);
    }
    for (ll x : xs) {
        CHECK_EQ(cht.query(x), best(x));
        size_t i = 0;
        while (i + 1 < pieces.size() && pieces[i + 1].from <= x) i++;
        CHECK_EQ(pieces[i].k * x + pieces[i].m, best(x));
    }
}

int main() {
    run(0, 1, 1, 1);
    run(1, 5, 5, 5);
    for (int it = 0; it < 2000; it++) run((int)test::rnd(1, 12), 3, 8, 20);  // many equal slopes
    for (int it = 0; it < 500; it++) run((int)test::rnd(1, 30), 20, 400, 100);
    for (int it = 0; it < 500; it++) run((int)test::rnd(1, 20), 1000000000, 1000000000000000000LL, 1000000000);
    for (int it = 0; it < 500; it++) run((int)test::rnd(1, 20), 1000000000000000000LL, 1000000000000000000LL, 4);

    // boundaries far outside long long: the flat line loses only where x cannot reach
    StaticCht far({{0, LLONG_MAX}, {1, LLONG_MIN}});
    CHECK_EQ((int)far.pieces().size(), 1);
    CHECK_EQ(far.query(LLONG_MAX), LLONG_MAX);
}
