// SPDX-License-Identifier: MIT
// Title: Floyd-Warshall (all-pairs shortest paths)
// Description: Distances and paths between every pair, with negative edges and negative cycles.
// Usage:
//   AllPairs r = floydWarshall(d);
//   d: n x n, d[u][v] is the cheapest edge u -> v or FW_INF; the diagonal holds self-loops
//   r.dist[u][v]: FW_INF unreachable, FW_NEG_INF unbounded below, else the shortest distance
//   r.path(u, v): vertices u..v, empty unless the distance is finite; path(u, u) is {u}
//   requires n * |weight| <= 1e18
// Complexity: O(n^3) time, O(n^2) memory; path is linear in its length.
constexpr long long FW_INF = LLONG_MAX, FW_NEG_INF = LLONG_MIN;

struct AllPairs {
    vector<vector<long long>> dist;
    vector<vector<int>> next; // vertex after u on the way to v
    vector<int> path(int u, int v) const {
        if (dist[u][v] == FW_INF || dist[u][v] == FW_NEG_INF) return {};
        vector<int> p{u};
        while (u != v) p.push_back(u = next[u][v]);
        return p;
    }
};

AllPairs floydWarshall(vector<vector<long long>> d) {
    int n = d.size();
    vector<vector<int>> next(n, vector<int>(n, -1));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++)
            if (d[i][j] != FW_INF) next[i][j] = j;
        d[i][i] = min(0LL, d[i][i]);
        next[i][i] = i;
    }
    // negative cycles double the sums at each step: cap them before they overflow
    const long long lowest = -(1LL << 62);
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++) {
            if (d[i][k] == FW_INF) continue;
            for (int j = 0; j < n; j++) {
                if (d[k][j] == FW_INF) continue;
                long long s = max(lowest, d[i][k] + d[k][j]);
                if (s < d[i][j]) d[i][j] = s, next[i][j] = next[i][k];
            }
        }
    for (int k = 0; k < n; k++) {
        if (d[k][k] >= 0) continue;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] != FW_INF && d[k][j] != FW_INF) d[i][j] = FW_NEG_INF;
    }
    return {d, next};
}
