// SPDX-License-Identifier: MIT
// Title: Tree isomorphism
// Description: Exact classes of rooted subtrees (AHU with a map), and unrooted trees by centers.
// Usage:
//   TreeIsomorphism iso;
//   auto c = iso.classify(g, root);   // c[v]: class of the subtree of v, -1 if unreachable
//                                     // equal classes (same iso) mean isomorphic subtrees
//   iso.isomorphic(g, h)              // g, h: undirected adjacency lists of trees
// Complexity: O(n log n) time per tree, O(total n) memory in the instance.
struct TreeIsomorphism {
    map<vector<int>, int> ids;  // sorted classes of the children -> class

    vector<int> classify(const vector<vector<int>> &g, int root) {
        int n = (int)g.size();
        vector<int> cls(n, -1), par(n, -1), order{root};
        for (size_t i = 0; i < order.size(); i++)
            for (int u : g[order[i]])
                if (u != par[order[i]]) par[u] = order[i], order.push_back(u);
        for (int i = (int)order.size() - 1; i >= 0; i--) {
            int v = order[i];
            vector<int> kids;
            for (int u : g[v])
                if (u != par[v]) kids.push_back(cls[u]);
            sort(kids.begin(), kids.end());
            cls[v] = ids.emplace(kids, (int)ids.size()).first->second;
        }
        return cls;
    }

    // the one or two middle vertices, left after peeling the leaves layer by layer
    static vector<int> centers(const vector<vector<int>> &g) {
        int n = (int)g.size();
        vector<int> degree(n), layer, next;
        for (int v = 0; v < n; v++) {
            degree[v] = (int)g[v].size();
            if (degree[v] <= 1) layer.push_back(v);
        }
        for (int left = n; left > 2; layer.swap(next)) {
            left -= (int)layer.size();
            next.clear();
            for (int v : layer)
                for (int u : g[v])
                    if (--degree[u] == 1) next.push_back(u);
        }
        return layer;
    }

    bool isomorphic(const vector<vector<int>> &g, const vector<vector<int>> &h) {
        if (g.size() != h.size()) return false;
        if (g.empty()) return true;
        vector<int> a = centers(g), b = centers(h);
        if (a.size() != b.size()) return false;
        int want = classify(g, a[0])[a[0]];
        for (int c : b)
            if (classify(h, c)[c] == want) return true;
        return false;
    }
};
