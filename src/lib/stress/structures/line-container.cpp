#include "test.h"
#include "structures/line-container.cpp"
using ll = long long;

// lines and queries drawn from the given bounds; the answer by scanning every line
void run(int rounds, int ops, ll K, ll M, ll X) {
    for (int it = 0; it < rounds; it++) {
        LineContainer lc;
        vector<pair<ll, ll>> lines;
        for (int q = 0; q < ops; q++) {
            if (lines.empty() || test::rnd(0, 1)) {
                ll k = test::rnd(-K, K), m = test::rnd(-M, M);
                if (!lines.empty() && test::rnd(0, 4) == 0) k = lines[test::rnd(0, (ll)lines.size() - 1)].first;
                lc.add(k, m), lines.push_back({k, m});
            }
            for (ll x : {test::rnd(-X, X), -X, X, test::rnd(-min(X, 30LL), min(X, 30LL))}) {
                ll want = LLONG_MIN;
                for (auto [k, m] : lines) want = max(want, k * x + m);
                CHECK_EQ(lc.query(x), want);
            }
        }
    }
}

int main() {
    run(3000, 30, 3, 6, 12);                             // many ties and equal slopes
    run(1500, 60, 20, 400, 50);                          // negative x, lines that vanish
    run(500, 80, (ll)1e9, (ll)1e18, (ll)1e9);            // k x and m near 1e18
    run(500, 80, 3, (ll)1e18, (ll)1e18);                 // x near 1e18
    run(500, 40, 1, (ll)4e18, (ll)1e18);                 // m differences past 2^63

    // a single line, and one that never wins
    LineContainer lc;
    lc.add(2, 1);
    CHECK_EQ(lc.query(-5), -9LL);
    lc.add(2, 0);
    CHECK_EQ(lc.query(-5), -9LL);
    CHECK_EQ((int)lc.hull.size(), 1);
    lc.add(0, 100), lc.add(1, -100);
    CHECK_EQ((int)lc.hull.size(), 2);
}
