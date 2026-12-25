#include "test.h"
#include "geometry/point.cpp"
#include "geometry/rectangle-union.cpp"

using P = Point<long long>;
using Rects = vector<pair<P, P>>;

int main() {
    CHECK(rectangleUnionArea(Rects{}) == 0);
    CHECK(rectangleUnionArea(Rects{{{1, 1}, {1, 5}}, {{4, 4}, {2, 2}}}) == 0);
    const long long M = 1000000000000000000;
    CHECK(rectangleUnionArea(Rects{{{-M, -M}, {M, M}}}) == (__int128)(2 * M) * (2 * M));

    for (int it = 0; it < 20000; it++) {
        // a small grid makes rectangles touch, nest, repeat and be empty
        int w = (int)test::rnd(1, 9), n = (int)test::rnd(0, 8);
        Rects rs(n);
        vector<vector<char>> painted(2 * w, vector<char>(2 * w, 0));
        for (auto &[a, b] : rs) {
            a = P{test::rnd(-w, w), test::rnd(-w, w)};
            b = P{test::rnd(-w, w), test::rnd(-w, w)};
            if (test::rnd(0, 3) && a.x > b.x) swap(a.x, b.x);
            if (test::rnd(0, 3) && a.y > b.y) swap(a.y, b.y);
            for (long long x = a.x; x < b.x; x++)
                for (long long y = a.y; y < b.y; y++) painted[x + w][y + w] = 1;
        }
        long long want = 0;
        for (auto &row : painted) want += count(row.begin(), row.end(), 1);
        CHECK_EQ((long long)rectangleUnionArea(rs), want);
    }
}
