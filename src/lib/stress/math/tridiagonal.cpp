#include "test.h"
#include "math/gaussian-elimination.cpp"
#include "math/tridiagonal.cpp"

int main() {
    CHECK(tridiagonal(vector<double>{}, {}, {}, {}).empty());
    for (int it = 0; it < 1000; it++) {
        int n = it < 50 ? it + 1 : (int)test::rnd(1, 50);
        vector<double> diag(n), sup(n - 1), sub(n - 1), b(n);
        for (auto &x : sup) x = test::rndReal(-1, 1);
        for (auto &x : sub) x = test::rndReal(-1, 1);
        for (auto &x : b) x = test::rndReal(-10, 10);
        for (auto &x : diag) x = test::rnd(0, 1) ? test::rndReal(2.5, 4) : test::rndReal(-4, -2.5);
        vector<vector<double>> a(n, vector<double>(n, 0));
        for (int i = 0; i < n; i++) a[i][i] = diag[i];
        for (int i = 0; i + 1 < n; i++) a[i][i + 1] = sup[i], a[i + 1][i] = sub[i];
        auto x = tridiagonal(diag, sup, sub, b);
        auto want = solveLinear(a, b);
        CHECK(want.ok);
        CHECK_EQ((int)x.size(), n);
        for (int i = 0; i < n; i++) CHECK_NEAR(x[i], want.x[i], 1e-7);
    }
}
