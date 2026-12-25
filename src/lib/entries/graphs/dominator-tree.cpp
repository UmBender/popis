// SPDX-License-Identifier: MIT
// árvore de dominadores: Lengauer-Tarjan, com tudo numerado pela ordem da DFS
vector<int> dominatorTree(const vector<vector<int>>& g, int s) {
    int n = g.size(), k = 0;
    vector<int> num(n, -1), vertex, par;
    vector<vector<int>> preds(n);
    for (vector<pair<int, int>> stack = {{s, 0}}; !stack.empty();) {
        auto [u, p] = stack.back();
        stack.pop_back();
        if (num[u] >= 0) continue;
        num[u] = k++, vertex.push_back(u), par.push_back(p);
        for (int v : g[u]) stack.push_back({v, num[u]});
    }
    for (int u : vertex)
        for (int v : g[u]) preds[num[v]].push_back(num[u]);
    vector<int> semi(k), anc(k), label(k), dom(k, 0);
    vector<vector<int>> bucket(k);
    iota(semi.begin(), semi.end(), 0);
    anc = label = semi;
    auto compress = [&](auto&& self, int v) -> void {
        int a = anc[v];
        if (anc[a] == a) return;
        self(self, a);
        if (semi[label[a]] < semi[label[v]]) label[v] = label[a];
        anc[v] = anc[a];
    };
    auto eval = [&](int v) {  // o de menor semidominador no caminho até a raiz da floresta
        if (anc[v] == v) return v;
        compress(compress, v);
        return label[v];
    };
    for (int w = k - 1; w > 0; w--) {
        for (int p : preds[w]) semi[w] = min(semi[w], semi[eval(p)]);
        bucket[semi[w]].push_back(w);
        int p = anc[w] = par[w];
        for (int v : bucket[p]) {
            int u = eval(v);
            dom[v] = semi[u] < semi[v] ? u : p;  // u < v: o idom de v é o mesmo de u
        }
        bucket[p].clear();
    }
    vector<int> idom(n, -1);
    idom[s] = s;
    for (int w = 1; w < k; w++) {
        if (dom[w] != semi[w]) dom[w] = dom[dom[w]];
        idom[vertex[w]] = vertex[dom[w]];
    }
    return idom;
}
