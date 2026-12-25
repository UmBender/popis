// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point.cpp"
#include "geometry/circumcircle.cpp"

using test::rnd;

using P = Point<long long>;

int main() {
    int obtuse = 0;
    for (int it = 0; it < 20000; it++) {
        long long K = it % 2 ? 1 : 1000000, off = it % 3 ? 0 : 900000000;
        P a, b, c;
        for (P *p : {&a, &b, &c}) *p = {rnd(-30, 30) * K + off, rnd(-30, 30) * K - off};
        long long area2 = a.cross(b, c);
        if (area2 == 0) continue;
        Point<double> o = circumcenter(a, b, c);
        double want = sqrtl((long double)(a - b).dist2()) * sqrtl((long double)(b - c).dist2()) *
                      sqrtl((long double)(c - a).dist2()) / (2 * llabs(area2));
        CHECK_NEAR(circumradius(a, b, c) / want, 1.0, 1e-6);
        for (P p : {a, b, c}) CHECK_NEAR(double((Point<double>(p) - o).dist()) / want, 1.0, 1e-6);
        obtuse += (b - a).dot(c - a) < 0;
    }
    CHECK(obtuse > 0);
}
