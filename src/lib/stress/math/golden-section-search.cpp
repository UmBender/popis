#include "test.h"
#include "math/golden-section-search.cpp"

int main() {
    for (int it = 0; it < 3000; it++) {
        double lo = test::rndReal(-100, 100), hi = lo + test::rndReal(0, 200);
        // the known point is inside the interval, at one of its ends, or outside it
        double m = it % 4 == 0 ? lo : it % 4 == 1 ? hi : it % 4 == 2 ? test::rndReal(lo, hi)
                                                                     : test::rndReal(-300, 300);
        double want = clamp(m, lo, hi), k = test::rndReal(0.1, 10), base = test::rndReal(-5, 5);
        int kind = (int)test::rnd(0, 2), calls = 0;
        auto f = [&](double x) {
            calls++;
            CHECK(x >= lo - 1e-9 && x <= hi + 1e-9);
            double d = x - m;
            if (kind == 0) return base + k * fabs(d);
            if (kind == 1) return k * d * d;
            return k * (d > 0 ? d * d : -3 * d);  // lopsided
        };
        double got = goldenSectionSearch(lo, hi, f);
        CHECK(fabs(got - want) <= 1e-5);
        CHECK_EQ(calls, 102);
    }
}
