#include "test.h"
#include "geometry/point.cpp"
#include "geometry/polygon-area.cpp"
#include "geometry/segment-intersection.cpp"
#include "geometry/polygon-center.cpp"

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

// ear clipping of a counterclockwise simple polygon, then the weighted mean of the triangles
static Point<double> naive(vector<P> v) {
    double sx = 0, sy = 0, area = 0;
    while (v.size() >= 3) {
        int n = (int)v.size();
        bool clipped = false;
        for (int i = 0; i < n && !clipped; i++) {
            P a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n];
            long long w = a.cross(b, c);
            if (w < 0) continue;
            bool ear = true;
            for (P p : v)
                if (p != a && p != b && p != c && a.cross(b, p) >= 0 && b.cross(c, p) >= 0 && c.cross(a, p) >= 0)
                    ear = false;
            if (w > 0 && !ear) continue;
            sx += w * double(a.x + b.x + c.x) / 3, sy += w * double(a.y + b.y + c.y) / 3, area += w;
            v.erase(v.begin() + i);
            clipped = true;
        }
        CHECK(clipped);
    }
    return {sx / area, sy / area};
}

int main() {
    auto g = polygonCentroid(vector<P>{{0, 0}, {3, 0}, {0, 3}});
    CHECK_NEAR(g.x, 1.0, 1e-12), CHECK_NEAR(g.y, 1.0, 1e-12);

    const P far{1000000000, -1000000000};
    for (int it = 0; it < 5000;) {
        vector<P> v(test::rnd(3, 8));
        for (auto &q : v) q = P{test::rnd(0, 8), test::rnd(0, 8)};
        if (!isSimple(v) || polyArea2(v) == 0) continue;
        it++;
        if (polyArea2(v) < 0) reverse(v.begin(), v.end());
        auto want = naive(v);
        auto moved = v, r = v;
        reverse(r.begin(), r.end());
        for (auto &q : moved) q += far;
        for (auto [got, shift] : {pair{polygonCentroid(v), P{}}, {polygonCentroid(r), P{}},
                                  {polygonCentroid(moved), far}}) {
            CHECK_NEAR(got.x - double(shift.x), want.x, 1e-6);
            CHECK_NEAR(got.y - double(shift.y), want.y, 1e-6);
        }
    }
}
