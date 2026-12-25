#include "test.h"
#include "geometry/point.cpp"
#include "geometry/linear-transformation.cpp"

using P = Point<long long>;
using D = Point<double>;

int main() {
    auto draw = [] { return D{test::rndReal(-100, 100), test::rndReal(-100, 100)}; };
    for (int it = 0; it < 100000; it++) {
        double angle = test::rndReal(-4, 4), scale = test::rndReal(0.1, 5);
        D move = draw(), p0 = draw(), p1 = draw(), r = draw();
        if ((p1 - p0).dist() < 1) continue;
        auto f = [&](D v) {
            return D{scale * (cos(angle) * v.x - sin(angle) * v.y),
                     scale * (sin(angle) * v.x + cos(angle) * v.y)} + move;
        };
        D got = linearTransformation(p0, p1, f(p0), f(p1), r), want = f(r);
        CHECK_NEAR(got.x, want.x, 1e-6);
        CHECK_NEAR(got.y, want.y, 1e-6);
    }
    // integer similarities, v -> g v + h as complex numbers, including g = 0
    auto small = [] { return P{test::rnd(-3, 3), test::rnd(-3, 3)}; };
    int collapsed = 0;
    for (int it = 0; it < 100000; it++) {
        P g = small(), h = small(), p0 = small(), p1 = small(), r = small();
        if (p0 == p1) continue;
        collapsed += g == P{0, 0};
        auto f = [&](P v) { return P{g.x * v.x - g.y * v.y, g.x * v.y + g.y * v.x} + h; };
        D got = linearTransformation(p0, p1, f(p0), f(p1), r);
        CHECK_NEAR(got.x, double(f(r).x), 1e-9);
        CHECK_NEAR(got.y, double(f(r).y), 1e-9);
    }
    CHECK(collapsed > 0);
}
