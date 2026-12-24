// SPDX-License-Identifier: MIT
// Title: DSU with rollback
// Description: Union-find that undoes unions in reverse order; union by size, no path compression.
// Usage:
//   DsuRollback dsu(n);
//   dsu.unite(a, b)   merges; false if already together (nothing to undo)
//   dsu.find(x);  dsu.same(a, b);  dsu.size(x) (size of x's set);  dsu.count() (number of sets)
//   int s = dsu.snapshot();  ...  dsu.rollback(s);   // back to the state at s
// Complexity: O(log n) per find and unite, O(1) per undone union.
// Verify: https://judge.yosupo.jp/problem/dynamic_graph_vertex_add_component_sum
struct DsuRollback {
    vector<int> p;                   // p[x] < 0: x is a root and -p[x] is the size
    vector<pair<int, int>> history;  // (root that was attached, its old p)
    int comps;
    DsuRollback(int n = 0) : p(n, -1), comps(n) {}
    int find(int x) const {
        while (p[x] >= 0) x = p[x];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return false;
        if (p[a] > p[b]) swap(a, b);
        history.push_back({b, p[b]});
        p[a] += p[b], p[b] = a, comps--;
        return true;
    }
    bool same(int a, int b) const { return find(a) == find(b); }
    int size(int v) const { return -p[find(v)]; }
    int count() const { return comps; }
    int snapshot() const { return (int)history.size(); }
    void rollback(int s) {
        while ((int)history.size() > s) {
            auto [child, old] = history.back();
            history.pop_back();
            p[p[child]] -= old, p[child] = old, comps++;
        }
    }
};
