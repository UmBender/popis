// SPDX-License-Identifier: MIT
// Title: Flow with lower bounds
// Description: Feasible circulation and maximum s-t flow with lower and upper bounds on each edge.
// Usage:
//   BoundedFlow<T> b(n);                 // T = long long by default
//   int id = b.addEdge(u, v, lo, hi);    // directed, 0 <= lo <= hi
//   bool ok = b.feasible();              // circulation: every vertex conserves flow
//   T f = b.flow(s, t);                  // s != t; maximum net flow s -> t, or -1 if infeasible
//   b.flowOn(id)                         // flow on edge id after the last feasible call
// The upper bounds must add up to a value that fits in T. Each call starts from zero.
// Complexity: that of Dinic on n + 2 vertices and n + m + 1 edges.
template <class T = long long> struct BoundedFlow {
    struct Arc {
        int u, v;
        T lo, hi;
    };
    int n;
    vector<Arc> arcs;
    vector<T> result;
    BoundedFlow(int n_) : n(n_) {}
    int addEdge(int u, int v, T lo, T hi) {
        arcs.push_back({u, v, lo, hi}), result.push_back(T{});
        return (int)arcs.size() - 1;
    }
    bool feasible() { return solve(-1, -1) >= 0; }
    T flow(int s, int t) { return solve(s, t); }
    T flowOn(int id) const { return result[id]; }
    T solve(int s, int t) {
        int from = n, to = n + 1, m = (int)arcs.size();
        Dinic<T> d(n + 2);
        vector<T> excess(n);  // forced inflow minus forced outflow
        for (const Arc &a : arcs) {
            d.addEdge(a.u, a.v, a.hi - a.lo);
            excess[a.v] += a.lo, excess[a.u] -= a.lo;
        }
        T need{};
        for (int v = 0; v < n; v++) {
            if (excess[v] > 0) d.addEdge(from, v, excess[v]), need += excess[v];
            if (excess[v] < 0) d.addEdge(v, to, -excess[v]);
        }
        int back = -1;
        if (s >= 0) back = d.addEdge(t, s, numeric_limits<T>::max());
        if (d.flow(from, to) != need) return -1;
        T value{};
        if (s >= 0) {
            value = d.flowOn(back);
            d.e[2 * back].cap = d.e[2 * back + 1].cap = T{};  // drop t -> s, then augment
            value += d.flow(s, t);
        }
        for (int i = 0; i < m; i++) result[i] = arcs[i].lo + d.flowOn(i);
        return value;
    }
};
