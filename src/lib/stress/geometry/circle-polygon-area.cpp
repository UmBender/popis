#include "test.h"
#include "geometry/point.cpp"
#include "geometry/polygon-area.cpp"
#include "geometry/segment-intersection.cpp"
#include "geometry/circle-polygon-area.cpp"

using P = Point<long long>;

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

// vertical slices (midpoint rule): at each x, the parts of the polygon's chords inside the disc.
// The x range is cut at the vertices, where the chord length is not smooth.
static double naive(P c, double r, const vector<P> &v) {
    int n = (int)v.size();
    vector<double> cuts{c.x - r, c.x + r};
    for (P p : v)
        if (p.x > c.x - r && p.x < c.x + r) cuts.push_back(p.x);
    sort(cuts.begin(), cuts.end());
    double total = 0;
    for (size_t k = 0; k + 1 < cuts.size(); k++) {
        const int S = 4000;
        double w = (cuts[k + 1] - cuts[k]) / S;
        for (int s = 0; s < S; s++) {
            double x = cuts[k] + (s + 0.5) * w;
            double h = sqrt(max(0.0, r * r - (x - c.x) * (x - c.x)));
            vector<double> ys;
            for (int i = 0; i < n; i++) {
                P a = v[i], b = v[(i + 1) % n];
                if ((a.x < x) != (b.x < x)) ys.push_back(a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x));
            }
            sort(ys.begin(), ys.end());
            for (size_t i = 0; i + 1 < ys.size(); i += 2)
                total += w * max(0.0, min(ys[i + 1], c.y + h) - max(ys[i], c.y - h));
        }
    }
    return total;
}

int main() {
    const double pi = acos(-1.0);
    vector<P> square{{0, 0}, {4, 0}, {4, 4}, {0, 4}};
    CHECK_EQ(circlePolygonArea(P{2, 2}, 1, vector<P>{}), 0.0);
    CHECK_NEAR(circlePolygonArea(P{2, 2}, 0, square), 0.0, 1e-12);
    CHECK_NEAR(circlePolygonArea(P{0, 0}, 0, square), 0.0, 1e-12);
    CHECK_NEAR(circlePolygonArea(P{2, 2}, 2, square), 4 * pi, 1e-9);  // tangent from inside
    CHECK_NEAR(circlePolygonArea(P{0, 0}, 2, square), pi, 1e-9);      // centre on a vertex
    CHECK_NEAR(circlePolygonArea(P{2, 0}, 1, square), pi / 2, 1e-9);  // centre on an edge
    CHECK_NEAR(circlePolygonArea(P{9, 9}, 1, square), 0.0, 1e-9);

    // one contains the other
    for (int it = 0; it < 2000; it++) {
        P c{test::rnd(-20, 20), test::rnd(-20, 20)};
        vector<P> v{{-20, -20}, {20, -20}, {20, 20}, {-20, 20}};
        CHECK_NEAR(circlePolygonArea(c, 100, v), 1600.0, 1e-9);
        for (auto &q : v) q = q * 10;
        double r = test::rndReal(0, 100);
        CHECK_NEAR(circlePolygonArea(c, r, v), pi * r * r, 1e-9);
    }

    int partial = 0;
    for (int it = 0; it < 600;) {
        vector<P> v(test::rnd(3, 8));
        for (auto &q : v) q = P{test::rnd(0, 8), test::rnd(0, 8)};
        if (!isSimple(v)) continue;
        it++;
        P c{test::rnd(-2, 10), test::rnd(-2, 10)};
        double r = it % 2 ? double(test::rnd(1, 7)) : test::rndReal(0.1, 8);
        double want = naive(c, r, v), got = circlePolygonArea(c, r, v);
        CHECK_NEAR(got, want, 1e-4);
        partial += want > 0.1 && want < min(pi * r * r, fabs(double(polyArea2(v))) / 2) - 0.1;
        reverse(v.begin(), v.end());
        CHECK_NEAR(circlePolygonArea(c, r, v), got, 1e-9);
    }
    CHECK(partial > 200);
}
