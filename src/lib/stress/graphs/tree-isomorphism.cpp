#include "test.h"
#include "graphs/tree-isomorphism.cpp"

using Graph = vector<vector<int>>;

// try every relabeling; root -1 compares unrooted trees
bool brute(const Graph &g, int a, const Graph &h, int b) {
    if (g.size() != h.size()) return false;
    int n = (int)g.size();
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);
    do {
        bool ok = a < 0 || p[a] == b;
        for (int v = 0; v < n && ok; v++)
            for (int u : g[v])
                if (!count(h[p[v]].begin(), h[p[v]].end(), p[u])) ok = false;
        if (ok) return true;
    } while (next_permutation(p.begin(), p.end()));
    return false;
}

// subtree of v when g is rooted at 0, with v relabeled as 0
Graph subtree(const Graph &g, int v) {
    vector<int> par(g.size(), -1), order{0};
    for (size_t i = 0; i < order.size(); i++)
        for (int u : g[order[i]])
            if (u != par[order[i]]) par[u] = order[i], order.push_back(u);
    vector<int> id(g.size(), -1);
    id[v] = 0;
    int k = 1;
    Graph s(1);
    for (int u : order)
        if (u != v && par[u] >= 0 && id[par[u]] >= 0) {
            id[u] = k++;
            s.push_back({id[par[u]]});
            s[id[par[u]]].push_back(id[u]);
        }
    return s;
}

int main() {
    TreeIsomorphism iso;
    CHECK(iso.isomorphic({}, {}));
    CHECK(!iso.isomorphic({}, Graph(1)));
    CHECK(iso.classify({{1}, {0}, {}}, 0)[2] == -1);
    int same = 0;
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, 7), m = it % 5 ? n : (int)test::rnd(1, 7);
        Graph g = test::rndTree(n), h = test::rndTree(m);
        bool want = brute(g, -1, h, -1);
        same += want;
        CHECK(iso.isomorphic(g, h) == want);
        vector<int> a = iso.classify(g, 0), b = iso.classify(h, 0);
        CHECK((a[0] == b[0]) == brute(g, 0, h, 0));
        if (it < 300)
            for (int v = 0; v < n; v++)
                for (int u = 0; u < m; u++)
                    CHECK((a[v] == b[u]) == brute(subtree(g, v), 0, subtree(h, u), 0));
    }
    CHECK(same > 100);
    // deep trees must not overflow the stack
    Graph path = test::rndTree(100000, 1);
    CHECK(iso.isomorphic(path, path));
}
