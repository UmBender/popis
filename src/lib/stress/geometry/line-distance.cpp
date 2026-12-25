#include "test.h"
#include "geometry/point.cpp"
#include "geometry/segment-intersection.cpp"
#include "geometry/line-distance.cpp"

using P = Point<long long>;
using L = Point<long double>;

// ternary search of a convex function on [lo, hi]
template <class F> static long double lowest(F f, long double lo, long double hi) {
    for (int i = 0; i < 100; i++) {
        long double m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
        if (f(m1) < f(m2)) hi = m2;
        else lo = m1;
    }
    return f(lo);
}

static long double toSegment(L a, L b, L p) {
    return lowest([&](long double t) { return (a + (b - a) * t - p).dist(); }, 0, 1);
}

int main() {
    auto draw = [](long long k) { return P{test::rnd(-k, k), test::rnd(-k, k)}; };
    int zero = 0, degenerate = 0;
    for (int it = 0; it < 4000; it++) {
        P a = draw(5), b = draw(5), c = draw(5), d = draw(5), p = draw(5);
        degenerate += a == b;
        CHECK_NEAR(segmentDistance(a, b, p), (double)toSegment(L(a), L(b), L(p)), 1e-6);
        double want = (double)lowest(
            [&](long double t) { return toSegment(L(c), L(d), L(a) + L(b - a) * t); }, 0, 1);
        zero += segmentsIntersect(a, b, c, d);
        CHECK_NEAR(segmentsDistance(a, b, c, d), want, 1e-6);
        if (a == b) continue;
        L u(a), v(b - a);
        double mag = (double)lowest([&](long double t) { return (u + v * t - L(p)).dist(); }, -100, 100);
        int side = sgn((b - a).cross(p - a));
        CHECK_NEAR(lineDistance(a, b, p), side * mag, 1e-6);
        CHECK_EQ(sideOf(a, b, p, 0), side);
        for (double eps : {0.3, 1.7, 4.0})
            if (fabs(mag - eps) > 1e-6) CHECK_EQ(sideOf(a, b, p, eps), mag <= eps ? 0 : side);
    }
    CHECK(zero > 0), CHECK(degenerate > 0);
    // at the coordinate limit the sign is still the exact one
    for (int it = 0; it < 100000; it++) {
        P a = draw(1000000000), b = draw(1000000000), p = draw(1000000000);
        if (it % 2) p = {b.x, b.y - (b.y > 0 ? 1 : -1)};
        if (a == b) continue;
        __int128 cr = (__int128)(b.x - a.x) * (p.y - a.y) - (__int128)(b.y - a.y) * (p.x - a.x);
        CHECK_EQ(sideOf(a, b, p, 0), (cr > 0) - (cr < 0));
    }
}
