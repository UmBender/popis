// SPDX-License-Identifier: MIT
// Title: Push-relabel max flow
// Description: Highest-label push-relabel with the gap heuristic, edge ids, per-edge flow and min cut.
// Usage:
//   PushRelabel<T> d(n);             // T = long long by default
//   int id = d.addEdge(u, v, cap);   // directed; for undirected add both directions
//   T f = d.flow(s, t);              // s != t; flow added by this call
//   d.flowOn(id)                     // flow on edge id
//   d.minCut()                       // side[v] = v reachable from s in the residual graph
// The capacities leaving s must add up to a value that fits in T.
// Complexity: O(V^2 sqrt E).
template <class T = long long> struct PushRelabel {
    struct Edge {
        int to;
        T cap;
    };
    int n, src = 0;
    vector<Edge> e;  // edge 2i is the i-th added edge, 2i + 1 its residual
    vector<T> orig;
    vector<vector<int>> g;
    PushRelabel(int n_) : n(n_), g(n_) {}
    int addEdge(int u, int v, T cap) {
        g[u].push_back((int)e.size()), e.push_back({v, cap});
        g[v].push_back((int)e.size()), e.push_back({u, T{}});
        orig.push_back(cap);
        return (int)orig.size() - 1;
    }
    T flow(int s, int t) {
        src = s;
        vector<T> excess(n);
        vector<int> h(n), cur(n), cnt(2 * n + 1);
        vector<vector<int>> active(2 * n);  // vertices with excess, by height
        int top = 0;
        h[s] = n, cnt[0] = n - 1, cnt[n]++;
        auto push = [&](int id, T d) {
            int v = e[id].to;
            e[id].cap -= d, e[id ^ 1].cap += d;
            if (excess[v] == T{} && v != s && v != t) active[h[v]].push_back(v), top = max(top, h[v]);
            excess[v] += d;
        };
        for (int id : g[s])
            if (e[id].cap > 0 && e[id].to != s) push(id, e[id].cap);
        while (top >= 0) {
            if (active[top].empty()) {
                top--;
                continue;
            }
            int v = active[top].back();
            active[top].pop_back();
            while (excess[v] > 0) {
                if (cur[v] == (int)g[v].size()) {  // relabel
                    int old = h[v], low = 2 * n;
                    for (int id : g[v])
                        if (e[id].cap > 0) low = min(low, h[e[id].to] + 1);
                    cnt[old]--, cnt[low]++, h[v] = low, cur[v] = 0;
                    // gap: nothing above an empty height below n can reach t anymore
                    if (cnt[old] == 0 && old < n)
                        for (int u = 0; u < n; u++)
                            if (h[u] > old && h[u] < n) cnt[h[u]]--, cnt[n + 1]++, h[u] = n + 1, cur[u] = 0;
                    continue;
                }
                int id = g[v][cur[v]], to = e[id].to;
                if (e[id].cap > 0 && h[v] == h[to] + 1) {
                    T d = min(excess[v], e[id].cap);
                    push(id, d);
                    excess[v] -= d;
                } else {
                    cur[v]++;
                }
            }
        }
        return excess[t];
    }
    T flowOn(int id) const { return orig[id] - e[2 * id].cap; }
    vector<char> minCut() {
        vector<char> side(n);
        vector<int> q = {src};
        side[src] = 1;
        for (int i = 0; i < (int)q.size(); i++)
            for (int id : g[q[i]])
                if (e[id].cap > 0 && !side[e[id].to]) side[e[id].to] = 1, q.push_back(e[id].to);
        return side;
    }
};
