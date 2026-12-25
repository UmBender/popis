#include "test.h"
#include "graphs/dominator-tree.cpp"

int main() {
    for (int it = 0; it < 40000; it++) {
        int n = (int)test::rnd(1, 9), s = (int)test::rnd(0, n - 1), m = (int)test::rnd(0, 3 * n);
        vector<vector<int>> g(n);
        for (int i = 0; i < m; i++) g[test::rnd(0, n - 1)].push_back((int)test::rnd(0, n - 1));
        // what s still reaches without the vertex `gone`
        auto reach = [&](int gone) {
            int seen = gone == s ? 0 : 1 << s;
            for (int before = -1; before != seen;) {
                before = seen;
                for (int u = 0; u < n; u++)
                    if (seen >> u & 1)
                        for (int v : g[u])
                            if (v != gone) seen |= 1 << v;
            }
            return seen;
        };
        int all = reach(-1);
        vector<int> doms(n, 0);
        for (int w = 0; w < n; w++)
            for (int v = 0; v < n; v++)
                if ((all >> w & 1) && (all >> v & 1) && (v == w || !(reach(v) >> w & 1))) doms[w] |= 1 << v;
        vector<int> got = dominatorTree(g, s);
        for (int w = 0; w < n; w++) {
            // the immediate one dominates w and is dominated by every other strict dominator
            int want = w == s ? s : -1;
            for (int v = 0; v < n && w != s; v++)
                if (v != w && (doms[w] >> v & 1) && doms[v] == (doms[w] & ~(1 << w))) want = v;
            CHECK_EQ(got[w], want);
        }
    }
}
