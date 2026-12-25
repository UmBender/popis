#include "test.h"
#include "geometry/point.cpp"
#include "geometry/convex-hull.cpp"
#include "geometry/point-in-polygon.cpp"
#include "geometry/point-in-convex.cpp"

using P = Point<long long>;

int main() {
    CHECK_EQ(pointInConvex(vector<P>{}, P{0, 0}), -1);
    const long long K = 50000000;
    const P mid{6, 6};
    int size[4] = {0, 0, 0, 0}, seen[3] = {0, 0, 0};
    for (int it = 0; it < 4000; it++) {
        vector<P> pts(test::rnd(1, 12)), v;
        // even coordinates, so the queries also fall between the vertices
        for (auto &q : pts) q = P{test::rnd(0, 6), test::rnd(0, 6)} * 2;
        for (int i : convexHull(pts)) v.push_back(pts[i]);
        rotate(v.begin(), v.begin() + test::rnd(0, (int)v.size() - 1), v.end());
        size[min<size_t>(v.size(), 4) - 1]++;
        auto big = v;
        for (auto &q : big) q = (q - mid) * K;
        for (int x = -1; x <= 13; x++)
            for (int y = -1; y <= 13; y++) {
                P p{x, y};
                int want = pointInPolygon(v, p);
                seen[want + 1]++;
                CHECK_EQ(pointInConvex(v, p), want);
                CHECK_EQ(pointInConvex(big, (p - mid) * K), want);
            }
    }
    for (int c : size) CHECK(c > 50);
    for (int c : seen) CHECK(c > 0);
}
