#include "test.h"
#include "math/simpson-integration.cpp"

int main() {
    for (int it = 0; it < 600; it++) {
        double a = test::rndReal(-3, 3), b = test::rndReal(-3, 3);  // a > b too
        int degree = (int)test::rnd(0, 6);
        vector<double> c(degree + 1);
        for (auto& v : c) v = test::rndReal(-5, 5);
        auto poly = [&](double x) {
            double y = 0;
            for (int i = degree; i >= 0; i--) y = y * x + c[i];
            return y;
        };
        auto primitive = [&](double x) {
            double y = 0;
            for (int i = degree; i >= 0; i--) y = y * x + c[i] / (i + 1);
            return y * x;
        };
        double want = primitive(b) - primitive(a);
        if (degree <= 3) CHECK(test::near(integrate(poly, a, b, (int)test::rnd(1, 4)), want, 1e-9));
        CHECK(test::near(integrate(poly, a, b, 500), want, 1e-7));
        CHECK(test::near(integrateAdaptive(poly, a, b, 1e-9), want, 1e-7));

        auto wave = [](double x) { return sin(x); };
        double area = cos(a) - cos(b);
        CHECK(test::near(integrate(wave, a, b, 500), area, 1e-8));
        CHECK(test::near(integrateAdaptive(wave, a, b, 1e-10), area, 1e-8));

        double top = test::rndReal(0, 9);
        auto root = [](double x) { return sqrt(max(x, 0.0)); };
        double under = 2.0 / 3 * top * sqrt(top);
        CHECK(test::near(integrate(root, 0, top, 4000), under, 1e-5));
        CHECK(test::near(integrateAdaptive(root, 0, top, 1e-9), under, 1e-7));
    }
    auto one = [](double) { return 1.0; };
    CHECK_EQ(integrate(one, 2, 2, 3), 0.0);
    CHECK_EQ(integrateAdaptive(one, 2, 2, 1e-9), 0.0);
}
