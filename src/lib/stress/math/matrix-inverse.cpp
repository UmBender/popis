#include "test.h"
#include "math/modint.cpp"
#include "math/determinant.cpp"
#include "math/matrix-inverse.cpp"
using Mint = ModInt<998244353>;

template <class T> vector<vector<T>> mul(const vector<vector<T>> &a, const vector<vector<T>> &b) {
    int n = (int)a.size();
    vector<vector<T>> c(n, vector<T>(n, T(0)));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            for (int k = 0; k < n; k++) c[i][j] = c[i][j] + a[i][k] * b[k][j];
    return c;
}

int main() {
    CHECK(matrixInverse(vector<vector<Mint>>{}).has_value());
    CHECK(!matrixInverse(vector<vector<double>>{{1, 2}, {2, 4}}));
    int singular = 0, regular = 0;
    for (int it = 0; it < 2000; it++) {
        int n = (int)test::rnd(1, 7), hi = it % 2 ? 998244352 : 2;
        vector<vector<Mint>> a(n, vector<Mint>(n));
        for (auto &row : a)
            for (auto &x : row) x = test::rnd(0, 3) ? test::rnd(0, hi) : 0;
        auto inv = matrixInverse(a);
        CHECK_EQ(inv.has_value(), !(determinant(a) == Mint(0)));
        if (!inv) {
            singular++;
            continue;
        }
        regular++;
        auto left = mul(*inv, a), right = mul(a, *inv);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                CHECK(left[i][j] == Mint(i == j));
                CHECK(right[i][j] == Mint(i == j));
            }
    }
    CHECK(singular > 100);
    CHECK(regular > 100);
    for (int it = 0; it < 500; it++) {  // double: a strong entry per row, rows shuffled
        int n = (int)test::rnd(1, 20);
        vector<vector<double>> a(n, vector<double>(n));
        for (int i = 0; i < n; i++) {
            for (auto &x : a[i]) x = test::rndReal(-1, 1);
            a[i][i] += n + 1;
        }
        for (int i = 1; i < n; i++) swap(a[i], a[test::rnd(0, i)]);
        auto inv = matrixInverse(a);
        CHECK(inv.has_value());
        auto left = mul(*inv, a), right = mul(a, *inv);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                CHECK_NEAR(left[i][j], (double)(i == j), 1e-9);
                CHECK_NEAR(right[i][j], (double)(i == j), 1e-9);
            }
    }
}
