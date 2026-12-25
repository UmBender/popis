// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point.cpp"
#include "geometry/circumcircle.cpp"
#include "geometry/enclosing-circle.cpp"

using test::rnd;

using P = Point<long long>;
using D = Point<double>;

int main() {
    CHECK_EQ(enclosingCircle(vector<P>{}).second, -1.0);
    for (int it = 0; it < 6000; it++) {
        int n = rnd(1, 8), range = it % 2 ? 3 : 1000;  // the small range repeats and aligns points
        long long off = it % 5 ? 0 : 500000000;
        vector<P> ps(n);
        for (P &p : ps) p = {rnd(-range, range) + off, it % 7 ? rnd(-range, range) - off : -off};
        double best = 1e18;
        auto consider = [&](D o) {
            double r = 0;
            for (P p : ps) r = max(r, double((D(p) - o).dist()));
            best = min(best, r);
        };
        for (int i = 0; i < n; i++)
            for (int j = i; j < n; j++) {
                consider((D(ps[i]) + D(ps[j])) / 2);
                for (int k = j + 1; k < n; k++)
                    if (ps[i].cross(ps[j], ps[k]) != 0) consider(circumcenter(ps[i], ps[j], ps[k]));
            }
        auto [o, r] = enclosingCircle(ps);
        CHECK_NEAR(r, best, 1e-5);
        for (P p : ps) CHECK((D(p) - o).dist() <= r + 1e-5);
    }
    // large input: every point on or inside one circle, with its four extremes present
    vector<P> many{{-5000, 0}, {5000, 0}, {0, -5000}, {0, 5000}};
    while (many.size() < 100000) {
        P p{rnd(-5000, 5000), rnd(-5000, 5000)};
        if (p.dist2() <= 25000000) many.push_back(p);
    }
    auto [o, r] = enclosingCircle(many);
    CHECK_NEAR(r, 5000.0, 1e-5), CHECK_NEAR(o.x, 0.0, 1e-5), CHECK_NEAR(o.y, 0.0, 1e-5);
}
