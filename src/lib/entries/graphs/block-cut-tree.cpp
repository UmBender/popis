// SPDX-License-Identifier: MIT
// Title: Block-cut tree
// Description: Articulation points, biconnected blocks and the forest that joins them.
// Usage:
//   BlockCutTree t(g);   // g: adjacency list of a simple undirected graph, connected or not
//   t.cut[v]      // is v an articulation point
//   t.blocks[b]   // vertices of block b; an isolated vertex is a block by itself
//   t.tree        // nodes 0..B-1 are the blocks (B = t.blocks.size()), the others the articulations
//   t.id[v]       // tree node of v: its own if it is an articulation, else its only block
// Complexity: O(V + E).
struct BlockCutTree {
    vector<char> cut;
    vector<vector<int>> blocks, tree;
    vector<int> id;
    BlockCutTree(const vector<vector<int>> &g) : cut(g.size(), 0), id(g.size(), -1) {
        int n = (int)g.size(), timer = 0;
        vector<int> tin(n, -1), low(n), st;
        auto dfs = [&](auto self, int v, int p) -> void {
            tin[v] = low[v] = timer++;
            st.push_back(v);
            for (int to : g[v]) {
                if (to == p) continue;
                if (tin[to] >= 0) {
                    low[v] = min(low[v], tin[to]);
                    continue;
                }
                self(self, to, v);
                low[v] = min(low[v], low[to]);
                if (low[to] < tin[v]) continue;
                // nothing below `to` climbs above v: what is stacked from `to` on, plus v, is a block
                blocks.push_back({v});
                for (int x = -1; x != to; st.pop_back()) x = st.back(), blocks.back().push_back(x);
            }
        };
        for (int v = 0; v < n; v++) {
            if (tin[v] >= 0) continue;
            if (g[v].empty()) blocks.push_back({v});
            else dfs(dfs, v, -1);
            st.clear();
        }
        vector<int> count(n, 0);
        for (const auto &block : blocks)
            for (int v : block) count[v]++;
        tree.resize(blocks.size());
        for (int v = 0; v < n; v++)
            if (count[v] > 1) cut[v] = 1, id[v] = (int)tree.size(), tree.push_back({});
        for (int b = 0; b < (int)blocks.size(); b++)
            for (int v : blocks[b]) {
                if (cut[v]) tree[b].push_back(id[v]), tree[id[v]].push_back(b);
                else id[v] = b;
            }
    }
};
