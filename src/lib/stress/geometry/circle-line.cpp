// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point.cpp"
#include "geometry/circle-line.cpp"

using test::rnd;

using P = Point<long long>;
using D = Point<double>;

int main() {
    int seen[3] = {0, 0, 0};
    for (int it = 0; it < 100000; it++) {
        P c{rnd(-6, 6), rnd(-6, 6)}, a{rnd(-6, 6), rnd(-6, 6)}, b{rnd(-6, 6), rnd(-6, 6)};
        long long r = rnd(0, 8);
        if (a == b) continue;
        long long cr = a.cross(b, c), lhs = cr * cr, rhs = r * r * (b - a).dist2();
        int want = lhs > rhs ? 0 : lhs == rhs ? 1 : 2;
        auto ps = circleLine(c, r, a, b);
        CHECK_EQ((int)ps.size(), want);
        seen[want]++;
        for (D p : ps) {
            CHECK_NEAR(double((p - D(c)).dist()), double(r), 1e-6);
            CHECK_NEAR((D(b) - D(a)).cross(p - D(a)), 0.0, 1e-6);
        }
        if (want == 2) CHECK((ps[1] - ps[0]).dot(D(b - a)) > 0);
    }
    CHECK(seen[0] > 0), CHECK(seen[1] > 0), CHECK(seen[2] > 0);
}
