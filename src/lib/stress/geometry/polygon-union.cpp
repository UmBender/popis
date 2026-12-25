#include "test.h"
#include "geometry/point.cpp"
#include "geometry/polygon-union.cpp"

using P = Point<long long>;
using D = Point<long double>;
using Poly = vector<P>;

// area of the intersection of counterclockwise convex polygons, clipping one by the other
static vector<D> clip(vector<D> poly, const vector<D> &by) {
    for (size_t k = 0; k < by.size(); k++) {
        D a = by[k], b = by[(k + 1) % by.size()];
        vector<D> out;
        for (size_t i = 0; i < poly.size(); i++) {
            D u = poly[i], v = poly[(i + 1) % poly.size()];
            long double su = a.cross(b, u), sv = a.cross(b, v);
            if (su >= 0) out.push_back(u);
            if ((su > 0 && sv < 0) || (su < 0 && sv > 0)) out.push_back(u + (v - u) * (su / (su - sv)));
        }
        poly = out;
    }
    return poly;
}

static long double area(const vector<D> &v) {
    long double s = 0;
    for (size_t i = 0; i < v.size(); i++) s += v[i].cross(v[(i + 1) % v.size()]);
    return s / 2;
}

// inclusion and exclusion over the subsets of triangles
static long double brute(const vector<Poly> &ts) {
    long double total = 0;
    for (int mask = 1; mask < 1 << ts.size(); mask++) {
        vector<D> poly{{-100, -100}, {100, -100}, {100, 100}, {-100, 100}};
        for (size_t i = 0; i < ts.size(); i++)
            if (mask >> i & 1) {
                vector<D> t;
                for (auto p : ts[i]) t.push_back(D(p));
                if (area(t) < 0) reverse(t.begin(), t.end());
                poly = clip(poly, t);
            }
        total += (__builtin_popcount(mask) % 2 ? 1 : -1) * area(poly);
    }
    return total;
}

int main() {
    CHECK_EQ(polygonUnionArea(vector<Poly>{}), 0.0);
    // triangles on a tiny grid: shared and collinear edges, shared vertices, repeats
    for (int it = 0; it < 60000; it++) {
        long long c = it % 2 ? 2 : 20;
        vector<Poly> ts(test::rnd(1, 6));
        for (auto &t : ts) {
            do {
                t.clear();
                for (int i = 0; i < 3; i++) t.push_back(P{test::rnd(-c, c), test::rnd(-c, c)});
            } while (t[0].cross(t[1], t[2]) == 0);
        }
        CHECK(fabsl(polygonUnionArea(ts) - brute(ts)) < 1e-6L);
    }
    // unit squares of a grid, in both orientations: the union is the set of cells used
    for (int it = 0; it < 3000; it++) {
        vector<Poly> sq(test::rnd(1, 30));
        set<pair<long long, long long>> used;
        for (auto &s : sq) {
            long long x = test::rnd(0, 4), y = test::rnd(0, 4);
            used.insert({x, y});
            s = {{x, y}, {x + 1, y}, {x + 1, y + 1}, {x, y + 1}};
            if (test::rnd(0, 1)) reverse(s.begin(), s.end());
        }
        CHECK(fabs(polygonUnionArea(sq) - (double)used.size()) < 1e-9);
    }
}
