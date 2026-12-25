#include "test.h"
#include "geometry/point.cpp"
#include "geometry/convex-hull.cpp"
#include "geometry/hull-diameter.cpp"

using P = Point<long long>;

static void check(const vector<P> &v) {
    int n = (int)v.size();
    long long want = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) want = max(want, (v[i] - v[j]).dist2());
    auto [d2, i, j] = hullDiameter(v);
    CHECK_EQ(d2, want);
    CHECK(0 <= i && i <= j && j < n);
    CHECK_EQ((v[i] - v[j]).dist2(), want);
}

int main() {
    CHECK((hullDiameter(vector<P>{{3, 4}}) == tuple{0LL, 0, 0}));
    CHECK((hullDiameter(vector<P>{{0, 0}, {3, 4}}) == tuple{25LL, 0, 1}));
    // rectangles: every side has a parallel one, from every starting vertex
    for (long long w = 1; w <= 6; w++)
        for (long long h = 1; h <= 6; h++) {
            vector<P> v{{0, 0}, {w, 0}, {w, h}, {0, h}};
            for (int k = 0; k < 4; k++) rotate(v.begin(), v.begin() + 1, v.end()), check(v);
        }
    int size[4] = {0, 0, 0, 0};
    for (int it = 0; it < 100000; it++) {
        long long c = it % 2 ? 4 : 1000000000;
        vector<P> pts(test::rnd(1, 30)), v;
        for (auto &q : pts) q = P{test::rnd(-c, c), test::rnd(-c, c)};
        for (int i : convexHull(pts)) v.push_back(pts[i]);
        rotate(v.begin(), v.begin() + test::rnd(0, (int)v.size() - 1), v.end());
        size[min<size_t>(v.size(), 4) - 1]++;
        check(v);
    }
    for (int c : size) CHECK(c > 100);
}
