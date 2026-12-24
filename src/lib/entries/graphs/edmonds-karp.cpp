// SPDX-License-Identifier: MIT
// Title: Edmonds-Karp max flow
// Description: Max flow by shortest augmenting paths, with edge ids, per-edge flow, limit and min cut.
// Usage:
//   EdmondsKarp<T> d(n);             // T = long long by default
//   int id = d.addEdge(u, v, cap);   // directed; for undirected add both directions
//   T f = d.flow(s, t);              // or d.flow(s, t, limit); s != t; continues the current flow
//   d.flowOn(id)                     // flow on edge id
//   d.minCut()                       // side[v] = v reachable from s in the residual graph
// Complexity: O(V E^2).
template <class T = long long> struct EdmondsKarp {
    struct Edge {
        int to;
        T cap;
    };
    int n, src = 0;
    vector<Edge> e;  // edge 2i is the i-th added edge, 2i + 1 its residual
    vector<T> orig;
    vector<vector<int>> g;
    EdmondsKarp(int n_) : n(n_), g(n_) {}
    int addEdge(int u, int v, T cap) {
        g[u].push_back((int)e.size()), e.push_back({v, cap});
        g[v].push_back((int)e.size()), e.push_back({u, T{}});
        orig.push_back(cap);
        return (int)orig.size() - 1;
    }
    // by[v] = edge that first reached v, -1 if unreached, -2 for s
    vector<int> bfs(int s) {
        vector<int> by(n, -1), q = {s};
        by[s] = -2;
        for (int i = 0; i < (int)q.size(); i++)
            for (int id : g[q[i]])
                if (e[id].cap > 0 && by[e[id].to] == -1) by[e[id].to] = id, q.push_back(e[id].to);
        return by;
    }
    T flow(int s, int t, T limit = numeric_limits<T>::max()) {
        src = s;
        T total{};
        while (total < limit) {
            vector<int> by = bfs(s);
            if (by[t] == -1) break;
            T add = limit - total;
            for (int v = t; v != s; v = e[by[v] ^ 1].to) add = min(add, e[by[v]].cap);
            for (int v = t; v != s; v = e[by[v] ^ 1].to) e[by[v]].cap -= add, e[by[v] ^ 1].cap += add;
            total += add;
        }
        return total;
    }
    T flowOn(int id) const { return orig[id] - e[2 * id].cap; }
    vector<char> minCut() {
        vector<int> by = bfs(src);
        vector<char> side(n);
        for (int v = 0; v < n; v++) side[v] = by[v] != -1;
        return side;
    }
};
