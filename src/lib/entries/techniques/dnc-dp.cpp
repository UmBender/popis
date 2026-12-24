// SPDX-License-Identifier: MIT
// Title: Divide and conquer DP
// Description: Cheapest way to cut [0, n) into exactly k non-empty pieces, when the best cut is monotone.
// Usage:
//   auto cost = [&](int l, int r) -> long long { ... };   // cost of the piece [l, r), l < r
//   dncDp(n, k, cost)   // minimum total cost, 1 <= k <= n
//   Requires, for a <= b < c <= d: cost(a, c) + cost(b, d) <= cost(a, d) + cost(b, c).
//   Example (square of the piece sum, p = prefix sums, values >= 0):
//     dncDp(n, k, [&](int l, int r) { return (p[r] - p[l]) * (p[r] - p[l]); });
// Complexity: O(k n log n) calls of cost.
template <class F>
long long dncDp(int n, int k, F cost) {
    // prev[i] / cur[i]: best cost of the first i elements, with one piece less / with j pieces
    vector<long long> prev(n + 1), cur(n + 1);
    for (int i = 1; i <= n; i++) prev[i] = cost(0, i);
    for (int j = 2; j <= k; j++) {
        // fills cur[lo..hi], knowing that their last cuts are in [from, to]
        auto solve = [&](auto &&self, int lo, int hi, int from, int to) -> void {
            if (lo > hi) return;
            int mid = lo + (hi - lo) / 2, cut = from;
            long long best = LLONG_MAX;
            for (int m = from; m <= min(to, mid - 1); m++) {
                long long v = prev[m] + cost(m, mid);
                if (v < best) best = v, cut = m;
            }
            cur[mid] = best;
            self(self, lo, mid - 1, from, cut);
            self(self, mid + 1, hi, cut, to);
        };
        solve(solve, j, n, j - 1, n - 1);
        swap(prev, cur);
    }
    return prev[n];
}
