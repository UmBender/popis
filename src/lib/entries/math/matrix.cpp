// SPDX-License-Identifier: MIT
// Title: Matrix
// Description: Dense matrix over any ring (ModInt, long long, long double): + - *, matrix-vector product, power.
// Usage:
//   Matrix<Mint> A(n, m);                      // n x m zero matrix (Matrix<T>() is 0 x 0)
//   Matrix<Mint> B({{1, 1}, {1, 0}});          // from rows (vector<vector<T>>)
//   A[i][j] = x;  A.n  A.m  A.a                // entries, sizes, the rows
//   A + B  A - B  A * B  A * v  A == B         // v: vector<T> of size A.m
//   A.pow(e)  Matrix<Mint>::identity(n)  A.transpose()   // pow: square A, e >= 0
// Complexity: O(n m k) product (i-k-j order, zero entries skipped), O(n^3 log e) power, O(n m) the rest.
// Verify: https://judge.yosupo.jp/problem/matrix_product
// Verify: https://judge.yosupo.jp/problem/pow_of_matrix
template <class T> struct Matrix {
    int n = 0, m = 0;
    vector<vector<T>> a;
    Matrix() {}
    Matrix(int rows, int cols) : n(rows), m(cols), a(rows, vector<T>(cols, T(0))) {}
    Matrix(const vector<vector<T>> &rows) : n((int)rows.size()), m(n ? (int)rows[0].size() : 0), a(rows) {}
    static Matrix identity(int k) {
        Matrix r(k, k);
        for (int i = 0; i < k; i++) r.a[i][i] = T(1);
        return r;
    }
    vector<T> &operator[](int i) { return a[i]; }
    const vector<T> &operator[](int i) const { return a[i]; }
    Matrix operator+(const Matrix &o) const {
        Matrix r = *this;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) r.a[i][j] += o.a[i][j];
        return r;
    }
    Matrix operator-(const Matrix &o) const {
        Matrix r = *this;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) r.a[i][j] -= o.a[i][j];
        return r;
    }
    Matrix operator*(const Matrix &o) const {  // (n x m) * (m x o.m)
        Matrix r(n, o.m);
        for (int i = 0; i < n; i++)
            for (int k = 0; k < m; k++) {
                if (a[i][k] == T(0)) continue;
                for (int j = 0; j < o.m; j++) r.a[i][j] += a[i][k] * o.a[k][j];
            }
        return r;
    }
    vector<T> operator*(const vector<T> &v) const {
        vector<T> r(n, T(0));
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) r[i] += a[i][j] * v[j];
        return r;
    }
    Matrix pow(long long e) const {
        Matrix r = identity(n), b = *this;
        for (; e; e >>= 1) {
            if (e & 1) r = r * b;
            if (e > 1) b = b * b;
        }
        return r;
    }
    Matrix transpose() const {
        Matrix r(m, n);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) r.a[j][i] = a[i][j];
        return r;
    }
    bool operator==(const Matrix &) const = default;
};
