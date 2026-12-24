#include "test.h"
#include "graphs/block-cut-tree.cpp"

int main() {
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(0, 8), density = (int)test::rnd(0, 100);
        vector<vector<int>> g(n);
        vector<int> adj(n, 0);
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 100) <= density) {
                    g[u].push_back(v), g[v].push_back(u);
                    adj[u] |= 1 << v, adj[v] |= 1 << u;
                }
        for (auto &a : g) shuffle(a.begin(), a.end(), test::gen);
        // components of the subgraph induced by the mask, by flooding
        auto comps = [&](int mask) {
            int count = 0;
            while (mask) {
                int seen = mask & -mask;
                for (int before = 0; before != seen;) {
                    before = seen;
                    for (int v = 0; v < n; v++)
                        if (seen >> v & 1) seen |= adj[v] & mask;
                }
                mask &= ~seen, count++;
            }
            return count;
        };
        BlockCutTree t(g);
        int all = (1 << n) - 1, cuts = 0;
        for (int v = 0; v < n; v++) {
            bool cut = comps(all & ~(1 << v)) > comps(all);
            CHECK_EQ((bool)t.cut[v], cut);
            cuts += cut;
        }
        // a block is a maximal connected set that no single removal disconnects
        vector<int> good, want, got;
        for (int s = 1; s <= all; s++) {
            bool ok = comps(s) == 1;
            for (int v = 0; v < n && ok; v++)
                if (s >> v & 1) ok = comps(s & ~(1 << v)) <= 1;
            if (ok) good.push_back(s);
        }
        for (int s : good)
            if (none_of(good.begin(), good.end(), [&](int o) { return o != s && (o & s) == s; })) want.push_back(s);
        for (const auto &block : t.blocks) {
            int s = 0;
            for (int v : block) CHECK(!(s >> v & 1)), s |= 1 << v;
            got.push_back(s);
        }
        sort(got.begin(), got.end());
        CHECK_EQ(got, want);
        // the tree: a forest with one component per component of g, joining blocks to their cuts
        int B = (int)t.blocks.size(), N = (int)t.tree.size(), edges = 0, trees = 0;
        CHECK_EQ(N, B + cuts);
        vector<char> seen(N, 0);
        for (int x = 0; x < N; x++) {
            edges += (int)t.tree[x].size();
            if (seen[x]) continue;
            trees++;
            vector<int> st = {x};
            seen[x] = 1;
            while (!st.empty()) {
                int y = st.back();
                st.pop_back();
                for (int z : t.tree[y])
                    if (!seen[z]) seen[z] = 1, st.push_back(z);
            }
        }
        CHECK_EQ(trees, comps(all));
        CHECK_EQ(edges / 2, N - trees);
        for (int v = 0; v < n; v++) {
            if (t.cut[v]) CHECK(t.id[v] >= B && t.id[v] < N);
            else CHECK(t.id[v] >= 0 && t.id[v] < B);
            for (int b = 0; b < B; b++) {
                bool in = find(t.blocks[b].begin(), t.blocks[b].end(), v) != t.blocks[b].end();
                if (!t.cut[v]) CHECK_EQ(in, t.id[v] == b);
                else CHECK_EQ(in, find(t.tree[b].begin(), t.tree[b].end(), t.id[v]) != t.tree[b].end());
            }
        }
    }
}
