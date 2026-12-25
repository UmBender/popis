#include "test.h"
#include "geometry/point.cpp"
#include "geometry/convex-hull.cpp"
#include "geometry/polygon-area.cpp"
#include "geometry/segment-intersection.cpp"
#include "geometry/polygon-cut.cpp"

using P = Point<long long>;
using D = Point<double>;

static bool isSimple(const vector<P> &v) {
    int n = (int)v.size();
    for (int i = 0; i < n; i++) {
        P a = v[i], b = v[(i + 1) % n], c = v[(i + 2) % n];
        if (a == b || (a.cross(b, c) == 0 && (a - b).dot(c - b) > 0)) return false;
        for (int j = i + 2; j < n; j++) {
            if (i == 0 && j == n - 1) continue;
            if (segmentsIntersect(a, b, v[j], v[(j + 1) % n])) return false;
        }
    }
    return true;
}

// area of the left part of a convex hull: hull of its left vertices and of the crossing points
static double naive(const vector<P> &v, P a, P b) {
    vector<D> pts;
    int n = (int)v.size();
    for (int i = 0; i < n; i++) {
        P p = v[i], q = v[(i + 1) % n];
        long long s = a.cross(b, p), t = a.cross(b, q);
        if (s >= 0) pts.push_back(D(p));
        if (s * t < 0) {
            // p + (q - p) u on the line, solved along the edge
            double u = double((a - p).cross(b - a)) / double((q - p).cross(b - a));
            pts.push_back(D(p) + D(q - p) * u);
        }
    }
    vector<D> h;
    for (int i : convexHull(pts)) h.push_back(pts[i]);
    return polyArea2(h) / 2;
}

int main() {
    CHECK(polygonCut(vector<P>{}, P{0, 0}, P{1, 0}).empty());
    vector<P> square{{0, 0}, {4, 0}, {4, 4}, {0, 4}};
    CHECK_EQ(polygonCut(square, P{5, 0}, P{5, 1}).size(), size_t(4));
    CHECK(polygonCut(square, P{5, 1}, P{5, 0}).empty());

    int convex = 0, nonConvex = 0;
    for (int it = 0; it < 6000;) {
        vector<P> v(test::rnd(3, 8));
        for (auto &q : v) q = P{test::rnd(0, 8), test::rnd(0, 8)};
        bool isHull = it % 2;
        if (isHull) {
            vector<P> h;
            for (int i : convexHull(v)) h.push_back(v[i]);
            v = h;
        }
        if (v.size() < 3 || !isSimple(v)) continue;
        P a{test::rnd(-1, 9), test::rnd(-1, 9)}, b{test::rnd(-1, 9), test::rnd(-1, 9)};
        if (a == b) continue;
        it++;
        if (test::rnd(0, 1)) reverse(v.begin(), v.end());
        auto left = polygonCut(v, a, b), right = polygonCut(v, b, a);
        CHECK_NEAR(polyArea2(left) + polyArea2(right), double(polyArea2(v)), 1e-9);
        for (auto p : left) CHECK((D(b) - D(a)).cross(p - D(a)) > -1e-9);
        for (auto p : right) CHECK((D(a) - D(b)).cross(p - D(b)) > -1e-9);
        if (isHull) convex++, CHECK_NEAR(fabs(polyArea2(left)) / 2, naive(v, a, b), 1e-9);
        else nonConvex++;
    }
    CHECK(convex > 2000), CHECK(nonConvex > 2000);
}
