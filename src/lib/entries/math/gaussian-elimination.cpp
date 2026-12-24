// SPDX-License-Identifier: MIT
// Title: Gaussian elimination
// Description: Solves A x = b over a field (double, long double, ModInt with prime mod): rank, one solution, kernel basis.
// Usage:
//   auto s = solveLinear(a, b);   // a: n rows of m columns (vector<vector<T>>), b: n values
//   s.rank                        // rank of a
//   s.ok                          // false when there is no solution (then s.x is empty)
//   s.x                           // one solution, m values (free variables set to 0)
//   s.basis                       // m - rank vectors; all solutions are s.x + their combinations
// Complexity: O(n m min(n, m)) time, O(n m) memory.
// Verify: https://judge.yosupo.jp/problem/system_of_linear_equations
template <class T> struct LinearSolution {
    int rank = 0;
    bool ok = false;
    vector<T> x;
    vector<vector<T>> basis;
};

template <class T> LinearSolution<T> solveLinear(vector<vector<T>> a, vector<T> b) {
    const double eps = 1e-9;  // floating point only: smaller values count as zero
    auto isZero = [&](const T &v) {
        if constexpr (is_floating_point_v<T>) return abs(v) <= eps;
        else return v == T(0);
    };
    int n = (int)a.size(), m = n ? (int)a[0].size() : 0;
    LinearSolution<T> res;
    vector<int> column;  // column[i]: pivot column of row i
    int r = 0;
    for (int c = 0; c < m && r < n; c++) {
        int p = -1;
        for (int i = r; i < n; i++) {
            if (isZero(a[i][c])) continue;
            if constexpr (is_floating_point_v<T>) {
                if (p < 0 || abs(a[i][c]) > abs(a[p][c])) p = i;  // largest absolute value
            } else {
                p = i;  // first non zero
                break;
            }
        }
        if (p < 0) continue;
        swap(a[p], a[r]), swap(b[p], b[r]);
        T inv = T(1) / a[r][c];
        for (int j = c; j < m; j++) a[r][j] = a[r][j] * inv;
        b[r] = b[r] * inv;
        for (int i = 0; i < n; i++) {
            if (i == r || isZero(a[i][c])) continue;
            T f = a[i][c];
            for (int j = c; j < m; j++) a[i][j] = a[i][j] - f * a[r][j];
            b[i] = b[i] - f * b[r];
        }
        column.push_back(c);
        r++;
    }
    res.rank = r;
    res.ok = true;
    for (int i = r; i < n; i++)
        if (!isZero(b[i])) res.ok = false;  // a row of zeros equal to a non zero value
    if (res.ok) {
        res.x.assign(m, T(0));
        for (int i = 0; i < r; i++) res.x[column[i]] = b[i];
    }
    vector<bool> isPivot(m, false);
    for (int c : column) isPivot[c] = true;
    for (int f = 0; f < m; f++) {
        if (isPivot[f]) continue;
        vector<T> v(m, T(0));
        v[f] = T(1);
        for (int i = 0; i < r; i++) v[column[i]] = T(0) - a[i][f];
        res.basis.push_back(v);
    }
    return res;
}
