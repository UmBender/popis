#include "test.h"
#include "graphs/link-cut-tree.cpp"

string join(string a, string b) { return a + b; }
string none() { return ""; }

int main() {
    for (int it = 0; it < 2000; it++) {
        int n = (int)test::rnd(1, 12);
        LinkCutTree<string, join, none> t(n);
        vector<set<int>> g(n);
        vector<string> value(n);
        // vertices of the forest path from u to v, empty if there is none
        auto path = [&](int u, int v) {
            vector<int> p;
            auto dfs = [&](auto &&self, int x, int from) -> bool {
                p.push_back(x);
                if (x == v) return true;
                for (int y : g[x])
                    if (y != from && self(self, y, x)) return true;
                p.pop_back();
                return false;
            };
            dfs(dfs, u, -1);
            return p;
        };
        for (int q = 0; q < 300; q++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1), type = (int)test::rnd(0, 4);
            if (type == 0) {
                bool ok = path(u, v).empty();
                CHECK_EQ(t.link(u, v), ok);
                if (ok) g[u].insert(v), g[v].insert(u);
            } else if (type == 1) {
                // half of the cuts hit an existing edge
                if (!g[u].empty() && test::rnd(0, 1)) v = *next(g[u].begin(), test::rnd(0, (int)g[u].size() - 1));
                bool ok = g[u].count(v) > 0;
                CHECK_EQ(t.cut(u, v), ok);
                g[u].erase(v), g[v].erase(u);
            } else if (type == 2) {
                value[u] = string(1, (char)('a' + test::rnd(0, 25)));
                t.set(u, value[u]);
            } else {
                vector<int> p = path(u, v);
                string want;
                for (int x : p) want += value[x];
                CHECK_EQ(t.connected(u, v), !p.empty());
                CHECK_EQ(t.query(u, v), want);
            }
        }
    }
}
