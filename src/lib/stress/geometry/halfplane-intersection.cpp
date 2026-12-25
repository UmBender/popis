#include "test.h"
#include "geometry/point.cpp"
#include "geometry/halfplane-intersection.cpp"

using P = Point<long long>;
using D = Point<long double>;

static long double area(const vector<D> &v) {
    long double s = 0;
    for (size_t i = 0; i < v.size(); i++) s += v[i].cross(v[(i + 1) % v.size()]);
    return s / 2;
}

// independent answer: clip the square by one line at a time
static long double brute(const vector<pair<P, P>> &hs, long double b) {
    vector<D> poly{{-b, -b}, {b, -b}, {b, b}, {-b, b}};
    for (auto [p, q] : hs) {
        D a(p), c(q);
        vector<D> out;
        for (size_t i = 0; i < poly.size(); i++) {
            D u = poly[i], v = poly[(i + 1) % poly.size()];
            long double su = a.cross(c, u), sv = a.cross(c, v);
            if (su >= 0) out.push_back(u);
            if ((su > 0 && sv < 0) || (su < 0 && sv > 0)) out.push_back(u + (v - u) * (su / (su - sv)));
        }
        poly = out;
    }
    return area(poly);
}

int main() {
    // opposite lines on the same place leave no area
    CHECK(halfplaneIntersection(vector<pair<P, P>>{{{0, 0}, {1, 0}}, {{1, 0}, {0, 0}}}, 5).empty());
    CHECK_EQ(halfplaneIntersection(vector<pair<P, P>>{}, 5).size(), 4u);
    int nonEmpty = 0, empty = 0;
    for (int it = 0; it < 100000; it++) {
        long long c = it % 2 ? 2 : 20;
        double b = it % 3 ? 25 : 2;
        vector<pair<P, P>> hs(test::rnd(1, 9));
        for (auto &[p, q] : hs) {
            do {
                p = P{test::rnd(-c, c), test::rnd(-c, c)};
                q = P{test::rnd(-c, c), test::rnd(-c, c)};
            } while (p == q);
        }
        auto got = halfplaneIntersection(hs, b);
        long double want = brute(hs, b);
        vector<D> v;
        for (auto q : got) v.push_back(D(q));
        CHECK(fabsl(area(v) - want) < 1e-6L);
        CHECK(got.empty() || got.size() >= 3);
        for (size_t i = 0; i < v.size(); i++)
            CHECK(v[i].cross(v[(i + 1) % v.size()], v[(i + 2) % v.size()]) > 1e-9L);
        got.empty() ? empty++ : nonEmpty++;
    }
    CHECK(nonEmpty > 1000);
    CHECK(empty > 1000);
}
