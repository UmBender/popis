#include "test.h"
#include "structures/wavelet-matrix.cpp"
using ll = long long;

// every range against its sorted copy
void checkAll(const vector<ll> &a) {
    int n = (int)a.size();
    WaveletMatrix wm(a);
    vector<ll> xs{LLONG_MIN, -1, 0, 1, LLONG_MAX};
    for (ll v : a) xs.push_back(v), xs.push_back(v - 1), xs.push_back(v + 1);
    for (int l = 0; l <= n; l++)
        for (int r = l; r <= n; r++) {
            vector<ll> s(a.begin() + l, a.begin() + r);
            sort(s.begin(), s.end());
            for (int k = 0; k < r - l; k++) CHECK_EQ(wm.kth(l, r, k), s[k]);
            for (ll x : xs) {
                auto lo = lower_bound(s.begin(), s.end(), x), hi = upper_bound(s.begin(), s.end(), x);
                CHECK_EQ(wm.countLess(l, r, x), (int)(lo - s.begin()));
                CHECK_EQ(wm.countEqual(l, r, x), (int)(hi - lo));
                CHECK_EQ(wm.prev(l, r, x), lo == s.begin() ? -1LL : *std::prev(lo));
                CHECK_EQ(wm.next(l, r, x), lo == s.end() ? -1LL : *lo);
            }
        }
}

int main() {
    checkAll({});
    checkAll({0});
    checkAll({5});
    checkAll({0, 0, 0});
    checkAll({LLONG_MAX - 1, 0, LLONG_MAX - 1});
    for (int it = 0; it < 150; it++) checkAll(test::rndVec<ll>((int)test::rnd(1, 20), 0, test::rnd(0, 12)));
    ll big = 1LL << 62;
    for (int it = 0; it < 40; it++) checkAll(test::rndVec<ll>((int)test::rnd(1, 18), big - 5, big + 5));
    for (int it = 0; it < 20; it++) checkAll(test::rndVec<ll>((int)test::rnd(1, 18), 0, big));
}
