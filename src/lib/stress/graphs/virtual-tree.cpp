#include "test.h"
#include "graphs/virtual-tree.cpp"

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = (int)test::rnd(1, 30);
        auto g = test::rndTree(n);
        int root = (int)test::rnd(0, n - 1), timer = 0;
        vector<int> up(n, -1), depth(n, 0), tin(n);
        auto dfs = [&](auto self, int v) -> void {
            tin[v] = timer++;
            for (int to : g[v])
                if (to != up[v]) up[to] = v, depth[to] = depth[v] + 1, self(self, to);
        };
        dfs(dfs, root);
        // the ancestors of v, itself first
        auto chain = [&](int v) {
            vector<int> c;
            for (; v >= 0; v = up[v]) c.push_back(v);
            return c;
        };
        auto lca = [&](int u, int v) {
            vector<int> a = chain(u);
            for (int x : chain(v))
                if (find(a.begin(), a.end(), x) != a.end()) return x;
            return -1;
        };
        int k = (int)test::rnd(0, 8);
        vector<int> vs;
        for (int i = 0; i < k; i++) vs.push_back((int)test::rnd(0, n - 1));
        set<int> want(vs.begin(), vs.end());
        for (int a : vs)
            for (int b : vs) want.insert(lca(a, b));
        auto [nodes, par] = virtualTree(vs, tin, lca);
        CHECK_EQ(nodes.size(), want.size());
        CHECK_EQ(par.size(), nodes.size());
        CHECK_EQ((set<int>(nodes.begin(), nodes.end())), want);
        for (size_t i = 0; i < nodes.size(); i++) {
            if (i) CHECK(tin[nodes[i - 1]] < tin[nodes[i]]);
            // the parent is the nearest proper ancestor that is also kept
            int p = up[nodes[i]];
            while (p >= 0 && !want.count(p)) p = up[p];
            CHECK_EQ(par[i], p);
        }
    }
}
