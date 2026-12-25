// SPDX-License-Identifier: MIT
// Title: Binary lifting
// Description: k-th ancestor, LCA and search up the ancestors in a rooted forest.
// Usage:
//   BinaryLifting up(par);       // par[v] = -1 at a root; parents in any order
//   up.kth(v, k)                 // k >= 0; -1 past the root
//   up.lca(u, v)                 // -1 if u and v are in different trees
//   up.firstTrue(v, pred)        // first of v, par[v], ... with pred true, -1 if none;
//                                // pred is monotone: once true, true up to the root
// Complexity: O(n log n) build and memory, O(log n) per query.
struct BinaryLifting {
    vector<int> depth;
    vector<vector<int>> up;  // up[j][v]: the ancestor 2^j levels above v, or -1
    BinaryLifting(const vector<int> &par) : depth(par.size(), -1), up{par} {
        int n = (int)par.size();
        vector<int> path;
        for (int s = 0; s < n; s++) {
            int v = s;
            while (v != -1 && depth[v] == -1) path.push_back(v), v = par[v];
            int d = v == -1 ? -1 : depth[v];
            while (!path.empty()) depth[path.back()] = ++d, path.pop_back();
        }
        for (int j = 1; (1 << j) < n; j++) {
            up.emplace_back(n, -1);
            for (int v = 0; v < n; v++)
                if (up[j - 1][v] != -1) up[j][v] = up[j - 1][up[j - 1][v]];
        }
    }
    int kth(int v, int k) const {
        if (k > depth[v]) return -1;
        for (int j = 0; k > 0; j++, k >>= 1)
            if (k & 1) v = up[j][v];
        return v;
    }
    int lca(int u, int v) const {
        if (depth[u] < depth[v]) swap(u, v);
        u = kth(u, depth[u] - depth[v]);
        if (u == v) return u;
        for (int j = (int)up.size() - 1; j >= 0; j--)
            if (up[j][u] != up[j][v]) u = up[j][u], v = up[j][v];
        return up[0][u];
    }
    template <class P> int firstTrue(int v, P pred) const {
        if (pred(v)) return v;
        for (int j = (int)up.size() - 1; j >= 0; j--)
            if (up[j][v] != -1 && !pred(up[j][v])) v = up[j][v];
        return up[0][v];
    }
};
