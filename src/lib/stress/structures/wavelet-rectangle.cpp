#include "test.h"
#include "structures/wavelet-matrix.cpp"
#include "structures/wavelet-rectangle.cpp"
using ll = long long;

// random updates, then a scan of the vector for every query
void run(int n, ll maxX, ll maxW) {
    vector<ll> xs = test::rndVec<ll>(n, 0, maxX), w = test::rndVec<ll>(n, -maxW, maxW);
    WaveletRectangle wr(xs, w);
    auto value = [&]() -> ll {
        if (n && test::rnd(0, 1)) return xs[test::rnd(0, n - 1)] + test::rnd(-1, 1);
        ll special[] = {LLONG_MIN, -1, 0, maxX, maxX + 1, LLONG_MAX};
        return test::rnd(0, 1) ? special[test::rnd(0, 5)] : test::rnd(0, maxX);
    };
    for (int q = 0; q < 200; q++) {
        if (n && test::rnd(0, 3) == 0) {
            int i = (int)test::rnd(0, n - 1);
            ll v = test::rnd(-maxW, maxW);
            wr.add(i, v), w[i] += v;
        }
        int l = (int)test::rnd(0, n), r = (int)test::rnd(0, n);
        if (l > r) swap(l, r);
        ll lo = value(), hi = value(), want = 0;
        for (int i = l; i < r; i++)
            if (lo <= xs[i] && xs[i] < hi) want += w[i];
        CHECK_EQ(wr.sum(l, r, lo, hi), want);
    }
}

int main() {
    run(0, 5, 5);
    run(1, 0, 5);
    for (int it = 0; it < 300; it++) run((int)test::rnd(1, 20), test::rnd(0, 12), 9);
    for (int it = 0; it < 100; it++) run((int)test::rnd(1, 40), 1LL << 62, 1000000000000LL);
}
