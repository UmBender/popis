// SPDX-License-Identifier: MIT
// Title: Linear system over GF(2)
// Description: Solves A x = b modulo 2 with bitset rows: rank, one solution, kernel basis.
// Usage:
//   vector<bitset<M>> a;                   // one equation per row, bit j = coefficient of x_j
//   auto s = solveLinearBinary(a, b, m);   // b: 0/1 per row; m <= M variables
//   s.rank                                 // rank of a
//   s.ok                                   // false when there is no solution (then s.x is zero)
//   s.x                                    // one solution (free variables set to 0)
//   s.basis                                // m - rank vectors; all solutions are s.x ^ their xors
// Complexity: O(n m^2 / 64) time (M close to m), O(n m / 64) memory.
// Verify: https://judge.yosupo.jp/problem/matrix_rank_mod_2
template <size_t M> struct BinarySolution {
    int rank = 0;
    bool ok = false;
    bitset<M> x;
    vector<bitset<M>> basis;
};

template <size_t M> BinarySolution<M> solveLinearBinary(vector<bitset<M>> a, vector<int> b, int m) {
    int n = (int)a.size(), r = 0;
    vector<int> column;  // column[i]: pivot column of row i
    for (int c = 0; c < m && r < n; c++) {
        int p = r;
        while (p < n && !a[p][c]) p++;
        if (p == n) continue;
        swap(a[p], a[r]), swap(b[p], b[r]);
        for (int i = 0; i < n; i++)
            if (i != r && a[i][c]) a[i] ^= a[r], b[i] ^= b[r];
        column.push_back(c);
        r++;
    }
    BinarySolution<M> res;
    res.rank = r;
    res.ok = true;
    for (int i = r; i < n; i++)
        if (b[i]) res.ok = false;  // 0 = 1
    if (res.ok)
        for (int i = 0; i < r; i++) res.x[column[i]] = b[i];
    vector<bool> isPivot(m, false);
    for (int c : column) isPivot[c] = true;
    for (int f = 0; f < m; f++) {
        if (isPivot[f]) continue;
        bitset<M> v;
        v[f] = 1;
        for (int i = 0; i < r; i++) v[column[i]] = a[i][f];
        res.basis.push_back(v);
    }
    return res;
}
