// SPDX-License-Identifier: MIT
// Title: Semiring matrix
// Description: Matrix product and power over a semiring given by add, mul, zero and one.
// Usage:
//   using Mat = SemiringMatrix<T, add, mul, zero, one>;  // add, mul: free functions T(T, T)
//   Mat a(n, m);  a[i][j] = w;                           // filled with zero
//   a * b  a.pow(e)  Mat::identity(k)                    // pow: square a, e >= 0
//   // zero must absorb mul: mul(zero, x) == zero (min-plus: check infinity inside mul)
// Complexity: O(n m k) per product, O(n^3 log e) per power.
// Verify: https://cses.fi/problemset/task/1724
template <class T, T (*add)(T, T), T (*mul)(T, T), T zero, T one> struct SemiringMatrix {
    int n = 0, m = 0;
    vector<vector<T>> a;
    SemiringMatrix(int rows, int cols) : n(rows), m(cols), a(rows, vector<T>(cols, zero)) {}
    static SemiringMatrix identity(int k) {
        SemiringMatrix r(k, k);
        for (int i = 0; i < k; i++) r.a[i][i] = one;
        return r;
    }
    vector<T> &operator[](int i) { return a[i]; }
    const vector<T> &operator[](int i) const { return a[i]; }
    SemiringMatrix operator*(const SemiringMatrix &o) const {  // (n x m) * (m x o.m)
        SemiringMatrix r(n, o.m);
        for (int i = 0; i < n; i++)
            for (int k = 0; k < m; k++) {
                if (a[i][k] == zero) continue;
                for (int j = 0; j < o.m; j++) r.a[i][j] = add(r.a[i][j], mul(a[i][k], o.a[k][j]));
            }
        return r;
    }
    SemiringMatrix pow(long long e) const {
        SemiringMatrix r = identity(n), b = *this;
        for (; e; e >>= 1) {
            if (e & 1) r = r * b;
            if (e > 1) b = b * b;
        }
        return r;
    }
};
