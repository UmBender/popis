// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point.cpp"
#include "geometry/circle-circle.cpp"

using test::rnd;

using P = Point<long long>;
using D = Point<double>;

// area by vertical slices: the common part of the two chords at each x
double slices(P a, long long r, P b, long long s) {
    double lo = max(a.x - r, b.x - s), hi = min(a.x + r, b.x + s);
    if (lo >= hi) return 0;
    const int N = 20000;
    double w = (hi - lo) / N, sum = 0;
    for (int i = 0; i < N; i++) {
        double x = lo + (i + 0.5) * w;
        double h = sqrt(max(0.0, r * r - (x - a.x) * (x - a.x)));
        double g = sqrt(max(0.0, s * s - (x - b.x) * (x - b.x)));
        sum += max(0.0, min(a.y + h, b.y + g) - max(a.y - h, b.y - g));
    }
    return sum * w;
}

int main() {
    int seen[3] = {0, 0, 0};
    for (int it = 0; it < 100000; it++) {
        P a{rnd(-6, 6), rnd(-6, 6)}, b{rnd(-6, 6), rnd(-6, 6)};
        long long r = rnd(0, 8), s = rnd(0, 8), d2 = (a - b).dist2();
        if (it < 600) CHECK_NEAR(circleOverlapArea(a, r, b, s), slices(a, r, b, s), 1e-3);
        auto ps = circleCircle(a, r, b, s);
        long long out = (r + s) * (r + s), in = (r - s) * (r - s);
        int want = d2 == 0 || d2 > out || d2 < in ? 0 : d2 == out || d2 == in ? 1 : 2;
        CHECK_EQ((int)ps.size(), want);
        seen[want]++;
        for (D p : ps) {
            CHECK_NEAR(double((p - D(a)).dist()), double(r), 1e-6);
            CHECK_NEAR(double((p - D(b)).dist()), double(s), 1e-6);
        }
        if (want == 2) CHECK((D(b) - D(a)).cross(ps[0] - D(a)) > 0);
    }
    CHECK(seen[0] > 0), CHECK(seen[1] > 0), CHECK(seen[2] > 0);
}
