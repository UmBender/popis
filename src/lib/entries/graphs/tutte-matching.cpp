// SPDX-License-Identifier: MIT
// Title: Tutte matching size
// Description: Size of a maximum matching in any graph: half the rank of a random Tutte matrix.
// Usage:
//   int k = tutteMatchingSize(n, edges);   // vertices 0..n-1, undirected edges
// Complexity: O(n^3). Monte Carlo: may answer too little, with probability about n / p.
// Verify: https://judge.yosupo.jp/problem/general_matching
int tutteMatchingSize(int n, const vector<pair<int, int>>& edges) {
    const uint64_t P = 2147483647;
    mt19937_64 rng(20261224);
    vector<vector<uint64_t>> a(n, vector<uint64_t>(n, 0));
    for (auto [u, v] : edges) {
        if (u == v || a[u][v]) continue;
        a[u][v] = rng() % (P - 1) + 1;
        a[v][u] = P - a[u][v];  // skew-symmetric
    }
    int rank = 0;
    for (int col = 0; col < n; col++) {
        int pivot = rank;
        while (pivot < n && !a[pivot][col]) pivot++;
        if (pivot == n) continue;
        swap(a[pivot], a[rank]);
        uint64_t inv = 1;
        for (uint64_t b = a[rank][col], e = P - 2; e; e >>= 1, b = b * b % P)
            if (e & 1) inv = inv * b % P;
        for (int i = rank + 1; i < n; i++) {
            if (!a[i][col]) continue;
            uint64_t f = P - a[i][col] * inv % P;
            for (int j = col; j < n; j++) a[i][j] = (a[i][j] + f * a[rank][j]) % P;
        }
        rank++;
    }
    return rank / 2;
}
