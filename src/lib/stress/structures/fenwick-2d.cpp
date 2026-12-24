#include "test.h"
#include "structures/fenwick-2d.cpp"
using ll = long long;

int main() {
    Fenwick2D<> none;
    CHECK_EQ(none.sum(0, 0), 0LL);

    for (int it = 0; it < 600; it++) {
        int h = it % 7 == 0 ? 1 : (int)test::rnd(1, 9), w = it % 5 == 0 ? 1 : (int)test::rnd(1, 9);
        Fenwick2D<ll> f(h, w);
        vector<vector<ll>> a(h, vector<ll>(w));
        auto naive = [&](int x1, int y1, int x2, int y2) {
            ll s = 0;
            for (int i = x1; i < x2; i++)
                for (int j = y1; j < y2; j++) s += a[i][j];
            return s;
        };
        for (int q = 0; q < 80; q++) {
            int x = (int)test::rnd(0, h - 1), y = (int)test::rnd(0, w - 1);
            ll v = test::rnd(-1e15, 1e15);
            f.add(x, y, v), a[x][y] += v;
            int x1 = (int)test::rnd(0, h), x2 = (int)test::rnd(0, h), y1 = (int)test::rnd(0, w), y2 = (int)test::rnd(0, w);
            if (x1 > x2) swap(x1, x2);
            if (y1 > y2) swap(y1, y2);
            CHECK_EQ(f.sum(x2, y2), naive(0, 0, x2, y2));
            CHECK_EQ(f.sum(x1, y1, x2, y2), naive(x1, y1, x2, y2));
            CHECK_EQ(f.sum(x1, y1, x1, y2), 0LL);
            CHECK_EQ(f.sum(x1, y1, x2, y1), 0LL);
        }
        CHECK_EQ(f.sum(0, 0, h, w), naive(0, 0, h, w));
    }
}
