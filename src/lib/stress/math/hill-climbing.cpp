#include "test.h"
#include "math/hill-climbing.cpp"

// convex bowl |M (x - m)|^2 + base, with M close to a diagonal matrix
template <size_t D> void bowl(int rounds) {
    for (int it = 0; it < rounds; it++) {
        array<double, D> m, start;
        array<array<double, D>, D> mat;
        for (size_t i = 0; i < D; i++) {
            m[i] = test::rndReal(-50, 50), start[i] = test::rndReal(-50, 50);
            for (size_t j = 0; j < D; j++)
                mat[i][j] = i == j ? test::rndReal(1, 2) : test::rndReal(-0.4, 0.4);
        }
        double base = it % 2 ? test::rndReal(-3, 3) : 0;
        auto f = [&](const array<double, D>& x) {
            double sum = base;
            for (size_t i = 0; i < D; i++) {
                double row = 0;
                for (size_t j = 0; j < D; j++) row += mat[i][j] * (x[j] - m[j]);
                sum += row * row;
            }
            return sum;
        };
        auto got = hillClimb(f, start, 64.0, 1e-9);
        for (size_t i = 0; i < D; i++) CHECK(fabs(got[i] - m[i]) <= 1e-5);
    }
}

int main() {
    bowl<1>(500);
    bowl<2>(500);
    bowl<3>(200);
    auto f = [](array<double, 1> x) { return fabs(x[0]); };
    CHECK_EQ(hillClimb(f, array<double, 1>{5}, 0.5, 1.0)[0], 5.0);  // step <= eps: no move
}
