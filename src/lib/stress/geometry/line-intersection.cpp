#include "test.h"
#include "geometry/point.cpp"
#include "geometry/line-intersection.cpp"

using P = Point<long long>;
using W = __int128;

int main() {
    vector<P> grid;
    for (int x = 0; x < 5; x++)
        for (int y = 0; y < 5; y++) grid.push_back({x, y});
    const long long K = 500000000;
    const P O{-1000000000, -1000000000};
    int seen[3] = {0, 0, 0};
    for (P a : grid)
        for (P b : grid)
            for (P c : grid)
                for (P d : grid) {
                    if (a == b || c == d) continue;
                    // each line as A x + B y = C, solved by Cramer in exact fractions
                    W A = b.y - a.y, B = a.x - b.x, C = A * a.x + B * a.y;
                    W E = d.y - c.y, F = c.x - d.x, G = E * c.x + F * c.y;
                    W det = A * F - E * B;
                    int want = det != 0 ? 1 : (A * G == E * C && B * G == F * C ? -1 : 0);
                    seen[want + 1]++;
                    double x = 0, y = 0;
                    if (det != 0) x = double((long long)(C * F - G * B)) / double((long long)det),
                                  y = double((long long)(A * G - E * C)) / double((long long)det);
                    auto [code, p] = lineIntersection(a, b, c, d);
                    CHECK_EQ(code, want);
                    if (want == 1) CHECK_NEAR(p.x, x, 1e-9), CHECK_NEAR(p.y, y, 1e-9);
                    auto [big, q] = lineIntersection(a * K + O, b * K + O, c * K + O, d * K + O);
                    CHECK_EQ(big, want);
                    if (want == 1) CHECK_NEAR(q.x, x * K + O.x, 1e-5), CHECK_NEAR(q.y, y * K + O.y, 1e-5);
                }
    CHECK(seen[0] > 0), CHECK(seen[1] > 0), CHECK(seen[2] > 0);
}
