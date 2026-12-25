#include "test.h"
#include "structures/dynamic-segtree-beats.cpp"
using ll = long long;

// the domain is cut at cut[0] < ... < cut[k]; a[i] is the value of all of [cut[i], cut[i + 1])
void run(const vector<ll> &cut, int ops) {
    int k = cut.size() - 1;
    vector<ll> a(k, 0);
    DynamicSegtreeBeats seg(cut[0], cut[k]);
    auto apply = [&](int type, int l, int r, ll x) {
        if (type == 0) seg.chmin(cut[l], cut[r], x);
        if (type == 1) seg.chmax(cut[l], cut[r], x);
        if (type == 2) seg.add(cut[l], cut[r], x);
        for (int i = l; i < r; i++) a[i] = type == 0 ? min(a[i], x) : type == 1 ? max(a[i], x) : a[i] + x;
    };
    for (int q = 0; q < ops; q++) {
        int l = (int)test::rnd(0, k), r = (int)test::rnd(l, k);
        int type = (int)test::rnd(0, 3);
        if (type < 3) {
            apply(type, l, r, test::rnd(-4, 4));
            // keeps value times length inside long long
            apply(0, 0, k, 4), apply(1, 0, k, -4);
        } else {
            ll sum = 0, lo = LLONG_MAX, hi = LLONG_MIN;
            for (int i = l; i < r; i++) {
                sum += a[i] * (cut[i + 1] - cut[i]);
                lo = min(lo, a[i]), hi = max(hi, a[i]);
            }
            CHECK_EQ(seg.sum(cut[l], cut[r]), sum);
            CHECK_EQ(seg.min(cut[l], cut[r]), lo);
            CHECK_EQ(seg.max(cut[l], cut[r]), hi);
        }
    }
}

int main() {
    // small domains, one position per piece, negative lo
    for (int it = 0; it < 800; it++) {
        int n = (int)test::rnd(1, 40);
        ll lo = test::rnd(-50, 0);
        vector<ll> cut(n + 1);
        iota(cut.begin(), cut.end(), lo);
        run(cut, 150);
    }
    // large domains against compressed coordinates
    const ll half = 500000000000000000LL;
    for (int it = 0; it < 500; it++) {
        set<ll> points = {-half, half};
        for (int i = (int)test::rnd(0, 20); i > 0; i--) points.insert(test::rnd(-half, half));
        run(vector<ll>(points.begin(), points.end()), 150);
    }
}
