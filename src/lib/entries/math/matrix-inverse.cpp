// SPDX-License-Identifier: MIT
// Title: Matrix inverse
// Description: Inverse of a square matrix over a field (double, ModInt with prime mod) by Gauss-Jordan.
// Usage:
//   auto inv = matrixInverse(a);   // a: n x n (vector<vector<T>>)
//   if (inv) (*inv)[i][j]          // empty when a is singular (double: pivot <= 1e-9)
// Complexity: O(n^3) time, O(n^2) memory.
// Verify: https://judge.yosupo.jp/problem/inverse_matrix
template <class T> optional<vector<vector<T>>> matrixInverse(vector<vector<T>> a) {
    int n = (int)a.size();
    vector<vector<T>> res(n, vector<T>(n, T(0)));
    for (int i = 0; i < n; i++) res[i][i] = T(1);
    for (int c = 0; c < n; c++) {
        int p = c;
        if constexpr (is_floating_point_v<T>) {
            for (int i = c + 1; i < n; i++)
                if (abs(a[i][c]) > abs(a[p][c])) p = i;  // partial pivoting
            if (abs(a[p][c]) <= 1e-9) return nullopt;
        } else {
            while (p + 1 < n && a[p][c] == T(0)) p++;
            if (a[p][c] == T(0)) return nullopt;
        }
        swap(a[p], a[c]), swap(res[p], res[c]);
        T d = T(1) / a[c][c];
        for (int j = 0; j < n; j++) a[c][j] = a[c][j] * d, res[c][j] = res[c][j] * d;
        for (int i = 0; i < n; i++) {
            if (i == c || a[i][c] == T(0)) continue;
            T f = a[i][c];
            for (int j = 0; j < n; j++) {
                a[i][j] = a[i][j] - f * a[c][j];
                res[i][j] = res[i][j] - f * res[c][j];
            }
        }
    }
    return res;
}
