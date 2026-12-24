#include "test.h"
#include "geometry/point.cpp"
#include "geometry/point-in-polygon.cpp"
#include "geometry/segment-intersection.cpp"

using P = Point<long long>;

static bool isSimple(const vector<P> &v) {
    int n = (int)v.size();
    for (int i = 0; i < n; i++) {
        P a = v[i], b = v[(i + 1) % n], c = v[(i + 2) % n];
        // consecutive edges must not fold back over each other
        if (a == b || (a.cross(b, c) == 0 && (a - b).dot(c - b) > 0)) return false;
        for (int j = i + 2; j < n; j++) {
            if (i == 0 && j == n - 1) continue;
            if (segmentsIntersect(a, b, v[j], v[(j + 1) % n])) return false;
        }
    }
    return true;
}

// border: p is one of the lattice points of an edge; inside: a ray of slope 1/1000, which meets
// no lattice point of the small grid besides p, crosses an odd number of edges
static int naive(const vector<P> &v, P p) {
    int n = (int)v.size(), crossings = 0;
    for (int i = 0; i < n; i++) {
        P a = v[i], b = v[(i + 1) % n];
        long long g = gcd(b.x - a.x, b.y - a.y);
        for (long long k = 0; k <= g; k++)
            if (a + P{(b.x - a.x) / g, (b.y - a.y) / g} * k == p) return 0;
        P q = p + P{100000, 100};
        if (sgn(p.cross(q, a)) * sgn(p.cross(q, b)) < 0 && sgn(a.cross(b, p)) * sgn(a.cross(b, q)) < 0)
            crossings++;
    }
    return crossings % 2 ? 1 : -1;
}

int main() {
    CHECK_EQ(pointInPolygon(vector<P>{}, P{0, 0}), -1);
    CHECK_EQ(pointInPolygon(vector<P>{{1, 1}}, P{1, 1}), 0);
    CHECK_EQ(pointInPolygon(vector<P>{{1, 1}}, P{0, 1}), -1);
    CHECK_EQ(pointInPolygon(vector<P>{{0, 0}, {4, 4}}, P{2, 2}), 0);
    CHECK_EQ(pointInPolygon(vector<P>{{0, 0}, {4, 4}}, P{1, 2}), -1);

    const long long K = 100000000;
    const P mid{6, 6};
    int nonConvex = 0, seen[3] = {0, 0, 0};
    for (int it = 0; it < 3000;) {
        int n = (int)test::rnd(3, 8);
        vector<P> v(n);
        // even coordinates, so the queries also fall between the vertices
        for (auto &q : v) q = P{test::rnd(0, 6), test::rnd(0, 6)} * 2;
        if (!isSimple(v)) continue;
        it++;
        bool left = false, right = false;
        for (int i = 0; i < n; i++) {
            long long t = v[i].cross(v[(i + 1) % n], v[(i + 2) % n]);
            left |= t > 0, right |= t < 0;
        }
        nonConvex += left && right;
        auto r = v, big = v;
        reverse(r.begin(), r.end());
        for (auto &q : big) q = (q - mid) * K;
        for (int x = -1; x <= 13; x++)
            for (int y = -1; y <= 13; y++) {
                P p{x, y};
                int want = naive(v, p);
                seen[want + 1]++;
                CHECK_EQ(pointInPolygon(v, p), want);
                CHECK_EQ(pointInPolygon(r, p), want);
                CHECK_EQ(pointInPolygon(big, (p - mid) * K), want);
            }
    }
    CHECK(nonConvex > 500), CHECK(seen[0] > 0), CHECK(seen[1] > 0), CHECK(seen[2] > 0);
}
