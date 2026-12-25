#include "test.h"
#include "geometry/point.cpp"
#include "geometry/line-projection.cpp"

using P = Point<long long>;
using D = Point<double>;

int main() {
    auto draw = [](long long k) { return P{test::rnd(-k, k), test::rnd(-k, k)}; };
    for (int it = 0; it < 200000; it++) {
        long long k = it % 2 ? 3 : 1000;
        P a = draw(k), b = draw(k), p = draw(k);
        if (a == b) continue;
        D u(a), dir(b - a), w(p), f = project(a, b, p), m = reflect(a, b, p);
        double len = sqrt(dir.dot(dir));
        // the foot is on the line and the way to it is perpendicular to the line
        CHECK_NEAR(dir.cross(f - u) / len, 0, 1e-8);
        CHECK_NEAR(dir.dot(w - f) / len, 0, 1e-8);
        CHECK_NEAR(f.x, (w.x + m.x) / 2, 1e-8);
        CHECK_NEAR(f.y, (w.y + m.y) / 2, 1e-8);
        D back = reflect(D(a), D(b), m);
        CHECK_NEAR(back.x, w.x, 1e-6);
        CHECK_NEAR(back.y, w.y, 1e-6);
    }
}
