// SPDX-License-Identifier: MIT
// Title: Minimum mean cycle (Karp)
// Description: The smallest average edge weight over all directed cycles.
// Usage:
//   auto best = minMeanCycle(n, edges);
//   edges: (u, v, weight), directed; self-loops and parallel edges count
//   best: {p, q}, the mean p / q reduced with q > 0 (zero is {0, 1}); empty if acyclic
//   requires n * |weight| <= 1e18
// Complexity: O(n (n + m)) time, O(n^2) memory.
optional<pair<long long, long long>> minMeanCycle(int n, const vector<tuple<int, int, long long>> &edges) {
    const long long none = LLONG_MAX;
    // walk[k][v]: cheapest walk with exactly k edges ending at v, starting anywhere
    vector<vector<long long>> walk(n + 1, vector<long long>(n, none));
    walk[0].assign(n, 0);
    for (int k = 1; k <= n; k++)
        for (auto [u, v, w] : edges)
            if (walk[k - 1][u] != none) walk[k][v] = min(walk[k][v], walk[k - 1][u] + w);
    auto below = [](pair<long long, long long> a, pair<long long, long long> b) {
        return (__int128)a.first * b.second < (__int128)b.first * a.second;
    };
    optional<pair<long long, long long>> best;
    for (int v = 0; v < n; v++) {
        if (walk[n][v] == none) continue;
        pair<long long, long long> worst{walk[n][v], n};
        for (int k = 1; k < n; k++) {
            if (walk[k][v] == none) continue;
            pair<long long, long long> mean{walk[n][v] - walk[k][v], n - k};
            if (below(worst, mean)) worst = mean;
        }
        if (!best || below(worst, *best)) best = worst;
    }
    if (best) {
        long long g = gcd(best->first, best->second);
        best = {best->first / g, best->second / g};
    }
    return best;
}
