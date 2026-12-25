// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point.cpp"
#include "geometry/circle-tangents.cpp"

using test::rnd;

using P = Point<long long>;
using D = Point<double>;

int main() {
    int seen[3] = {0, 0, 0};
    for (int it = 0; it < 200000; it++) {
        P a{rnd(-6, 6), rnd(-6, 6)}, b{rnd(-6, 6), rnd(-6, 6)};
        long long r = rnd(1, 8), s = rnd(0, 8), d2 = (a - b).dist2();
        bool inner = it % 2;
        long long k = inner ? r + s : r - s;
        int want = d2 == 0 || d2 < k * k ? 0 : d2 == k * k ? 1 : 2;
        auto ts = circleTangents(a, r, b, s, inner);
        CHECK_EQ((int)ts.size(), want);
        seen[want]++;
        for (auto [p, q] : ts) {
            D n = p - D(a);  // normal of the tangent at p
            CHECK_NEAR(double(n.dist()), double(r), 1e-6);
            CHECK_NEAR(double((q - D(b)).dist()), double(s), 1e-6);
            CHECK_NEAR(n.dot(q - p), 0.0, 1e-6);
            double side = n.dot(D(b) - p) / r;  // signed distance from b to the line
            CHECK_NEAR(fabs(side), double(s), 1e-6);
            if (s > 0) CHECK(inner ? side > 0 : side < 0);  // c1 is on the negative side
        }
        if (want == 2) CHECK((ts[0].first - ts[1].first).dist() > 1e-6);
    }
    CHECK(seen[0] > 0), CHECK(seen[1] > 0), CHECK(seen[2] > 0);
}
