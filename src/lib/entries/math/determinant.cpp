// SPDX-License-Identifier: MIT
// Title: Determinant
// Description: Determinant over a field (double, ModInt with prime mod) and modulo any m >= 1.
// Usage:
//   determinant<double>(a)     // a: square matrix (vector<vector<T>>), 0 x 0 gives 1
//   determinant<Mint>(a)       // T is a field: + - * / == and T(0), T(1)
//   determinantMod(a, m)       // long long entries of any sign, any m >= 1, result in [0, m)
// Complexity: O(n^3) field operations; determinantMod O(n^3 + n^2 log m). O(n^2) memory.
// Verify: https://judge.yosupo.jp/problem/matrix_det
// Verify: https://judge.yosupo.jp/problem/matrix_det_arbitrary_mod
template <class T> T determinant(vector<vector<T>> a) {
    int n = (int)a.size();
    T det = T(1);
    for (int c = 0; c < n; c++) {
        int p = c;
        if constexpr (is_floating_point_v<T>) {
            for (int i = c + 1; i < n; i++)
                if (abs(a[i][c]) > abs(a[p][c])) p = i;  // largest absolute value
        } else {
            while (p + 1 < n && a[p][c] == T(0)) p++;  // first non zero
        }
        if (a[p][c] == T(0)) return T(0);
        if (p != c) swap(a[p], a[c]), det = T(0) - det;
        det = det * a[c][c];
        T inv = T(1) / a[c][c];
        for (int i = c + 1; i < n; i++) {
            T f = a[i][c] * inv;
            for (int j = c; j < n; j++) a[i][j] = a[i][j] - f * a[c][j];
        }
    }
    return det;
}

long long determinantMod(vector<vector<long long>> a, long long m) {
    int n = (int)a.size();
    for (auto &row : a)
        for (auto &x : row) x %= m, x += x < 0 ? m : 0;
    long long det = 1 % m;
    for (int c = 0; c < n; c++) {
        for (int i = c + 1; i < n; i++)
            while (a[i][c]) {  // Euclid between rows c and i: no division modulo m
                long long q = a[c][c] / a[i][c];
                for (int j = c; j < n; j++) {
                    __int128 v = (a[c][j] - (__int128)q * a[i][j]) % m;
                    a[c][j] = (long long)(v < 0 ? v + m : v);
                }
                swap(a[c], a[i]);
                det = (m - det) % m;
            }
        det = (long long)((__int128)det * a[c][c] % m);
    }
    return det;
}
