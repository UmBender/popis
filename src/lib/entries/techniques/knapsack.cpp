// SPDX-License-Identifier: MIT
// Title: 0/1 knapsack
// Description: Best total value for every capacity, each item used at most once.
// Usage:
//   vector<long long> dp = knapsack(w, v, cap);   // weights >= 0, cap >= 0
//   dp[c]: largest value with total weight <= c, for c in [0, cap]; dp[cap] is the usual answer
//   items with negative value are never taken
// Complexity: O(n * cap) time, O(cap) memory.
vector<long long> knapsack(const vector<int> &w, const vector<long long> &v, int cap) {
    vector<long long> dp(cap + 1, 0);
    for (size_t i = 0; i < w.size(); i++)
        for (int c = cap; c >= w[i]; c--)  // downwards: dp[c - w[i]] does not use item i yet
            dp[c] = max(dp[c], dp[c - w[i]] + v[i]);
    return dp;
}
