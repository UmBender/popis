#include "test.h"
#include "techniques/distinct-intervals.cpp"
using ll = long long;
using P = pair<ll, ll>;
constexpr int COORD = 12;

// augmenting paths between intervals and the integers 0..COORD-1
static bool matchable(const vector<P> &iv) {
    vector<int> owner(COORD, -1);
    for (int i = 0; i < (int)iv.size(); i++) {
        vector<bool> seen(COORD);
        auto augment = [&](auto &&self, int u) -> bool {
            for (ll v = iv[u].first; v < iv[u].second; v++) {
                if (seen[v]) continue;
                seen[v] = true;
                if (owner[v] < 0 || self(self, owner[v])) return owner[v] = u, true;
            }
            return false;
        };
        if (!augment(augment, i)) return false;
    }
    return true;
}

static void check(const vector<P> &iv, ll shift) {
    vector<P> moved = iv;
    for (P &p : moved) p.first += shift, p.second += shift;
    auto got = distinctIntegers(moved);
    CHECK_EQ(got.has_value(), matchable(iv));
    if (!got) return;
    CHECK_EQ(got->size(), iv.size());
    for (size_t i = 0; i < iv.size(); i++) CHECK(moved[i].first <= (*got)[i] && (*got)[i] < moved[i].second);
    CHECK_EQ(set<ll>(got->begin(), got->end()).size(), iv.size());
}

int main() {
    check({}, 0);
    check({{3, 4}}, 0);
    check({{3, 3}}, 0);
    check({{5, 2}}, 0);
    check({{2, 4}, {2, 4}}, 0);
    check({{2, 4}, {2, 4}, {2, 4}}, 0);
    const ll big = 1000000000000000000LL;
    for (int it = 0; it < 20000; it++) {
        vector<P> iv(test::rnd(0, 9));
        for (P &p : iv) {
            p.first = test::rnd(0, COORD - 1);
            p.second = test::rnd(max(0LL, p.first - 1), min<ll>(COORD, p.first + 6));
        }
        check(iv, vector<ll>{0, -5, -big, big}[test::rnd(0, 3)]);
    }
}
