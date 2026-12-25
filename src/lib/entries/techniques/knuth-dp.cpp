// SPDX-License-Identifier: MIT
// Title: Knuth DP
// Description: Cheapest way to join [0, n) in an interval DP, with the best split between the neighbors'.
// Usage:
//   auto cost = [&](int l, int r) -> long long { ... };   // cost of joining [l, r), r - l >= 2
//   knuthDp(n, cost)   // dp[0][n]; 0 when n <= 1
//   dp[l][r] = cost(l, r) + min over l < m < r of dp[l][m] + dp[m][r]; dp[l][l + 1] = 0.
//   Requires cost to satisfy the quadrangle inequality and not to decrease as [l, r) grows.
//   Optimal BST of n keys: n + 1 leaves (the gaps); the root of [l, r) is key m - 1.
// Complexity: O(n^2) time and memory.
template <class F>
long long knuthDp(int n, F cost) {
    if (n <= 1) return 0;
    vector<vector<long long>> dp(n + 1, vector<long long>(n + 1, 0));
    vector<vector<int>> opt(n + 1, vector<int>(n + 1, 0));  // best split of [l, r)
    for (int l = 0; l < n; l++) opt[l][l + 1] = l;
    for (int len = 2; len <= n; len++)
        for (int l = 0, r = len; r <= n; l++, r++) {
            long long best = LLONG_MAX;
            for (int m = max(l + 1, opt[l][r - 1]); m <= min(r - 1, opt[l + 1][r]); m++) {
                long long v = dp[l][m] + dp[m][r];
                if (v < best) best = v, opt[l][r] = m;
            }
            dp[l][r] = best + cost(l, r);
        }
    return dp[0][n];
}
