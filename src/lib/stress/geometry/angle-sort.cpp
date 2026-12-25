#include "test.h"
#include "geometry/point.cpp"
#include "geometry/angle-sort.cpp"

using P = Point<long long>;

// atan2l on a small grid; the zero vector comes right before the other vectors of angle 0
static bool slowLess(P a, P b) {
    long double x = a.angle(), y = b.angle();
    if (fabsl(x - y) > 1e-12) return x < y;
    return a == P{0, 0} && b != P{0, 0};
}

int main() {
    vector<P> grid;
    for (int x = -4; x <= 4; x++)
        for (int y = -4; y <= 4; y++) grid.push_back({x, y});
    for (P a : grid)
        for (P b : grid) {
            CHECK_EQ(angleLess(a, b), slowLess(a, b));
            CHECK_EQ(angleLess(a * 250000000, b * 250000000), slowLess(a, b));
        }
    // strict weak order: transitive, and so is the tie
    auto tie = [](P a, P b) { return !angleLess(a, b) && !angleLess(b, a); };
    for (P a : grid)
        for (P b : grid)
            for (P c : grid) {
                if (angleLess(a, b) && angleLess(b, c)) CHECK(angleLess(a, c));
                if (tie(a, b) && tie(b, c)) CHECK(tie(a, c));
            }
    for (int it = 0; it < 20000; it++) {
        vector<P> ps(test::rnd(0, 12));
        long long k = it % 2 ? 1 : 4;
        for (P &p : ps) p = {test::rnd(-k, k), test::rnd(-k, k)};
        vector<P> want = ps;
        stable_sort(want.begin(), want.end(), slowLess);
        angleSort(ps);
        CHECK(ps == want);
    }
}
