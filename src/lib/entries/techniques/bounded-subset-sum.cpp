// SPDX-License-Identifier: MIT
// Title: Subset sum with small weights
// Description: Largest subset sum that does not exceed t, by balancing around the greedy prefix.
// Usage:
//   int best = boundedSubsetSum(w, t);   // weights >= 0, t >= 0
//   largest sum of a subset of w that is <= t (0 for the empty subset)
// Complexity: O(n * max w) time, O(n + max w) memory, max w over the weights <= t.
int boundedSubsetSum(const vector<int> &w, int t) {
    vector<int> a;  // an item heavier than t is never chosen
    for (int x : w)
        if (x <= t) a.push_back(x);
    int n = (int)a.size(), taken = 0, b = 0;
    while (b < n && a[b] <= t - taken) taken += a[b++];  // greedy prefix [0, b)
    if (b == n) return taken;
    int m = *max_element(a.begin(), a.end());
    // Slot x stands for the sum t - m + x. best[x] = largest s such that the sum is reachable
    // with every item of [0, s) still taken, so that any of them may be removed; -1 if none.
    vector<int> best(2 * m, -1), old;
    best[taken - t + m] = b;
    for (int i = b; i < n; i++) {
        old = best;
        for (int x = 0; x < m; x++)  // add item i to the sums below t
            best[x + a[i]] = max(best[x + a[i]], old[x]);
        for (int x = 2 * m - 1; x > m; x--)  // remove a prefix item from the sums above t
            for (int j = max(0, old[x]); j < best[x]; j++)  // j below old[x] was tried before
                best[x - a[j]] = max(best[x - a[j]], j);
    }
    int x = m;
    while (best[x] < 0) x--;
    return t - m + x;
}
