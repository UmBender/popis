// SPDX-License-Identifier: MIT
// numeração st: DFS a partir da aresta s-t e inserção numa lista (método de Tarjan)
vector<int> stNumbering(const vector<vector<int>>& g, int s, int t) {
    int n = g.size(), clock = 0;
    vector<int> pre(n, -1), low(n), par(n, s), order;
    pre[s] = clock++;
    auto dfs = [&](auto&& self, int u) -> void {
        pre[u] = clock++, low[u] = u, order.push_back(u);
        for (int v : g[u]) {
            if (pre[v] < 0) {
                par[v] = u;
                self(self, v);
                if (pre[low[v]] < pre[low[u]]) low[u] = low[v];
            } else if (pre[v] < pre[low[u]]) {
                low[u] = v;  // o vértice mais antigo alcançado pela subárvore
            }
        }
    };
    dfs(dfs, t);  // t é o único filho de s
    if ((int)order.size() != n - 1) return {};
    vector<int> prv(n, -1), nxt(n, -1);
    nxt[s] = t, prv[t] = s;
    vector<char> plus(n, 0);
    for (int i = 1; i < n - 1; i++) {
        int v = order[i], p = par[v];
        bool before = !plus[low[v]];  // entra antes ou depois do pai
        int a = before ? prv[p] : p, b = before ? p : nxt[p];
        nxt[a] = v, prv[v] = a, nxt[v] = b;
        if (b >= 0) prv[b] = v;
        plus[p] = before;
    }
    vector<int> res, pos(n);
    for (int v = s; v >= 0; v = nxt[v]) pos[v] = res.size(), res.push_back(v);
    // sem biconexidade a ordem sai errada: confere antes de devolver
    if (res.back() != t) return {};
    for (int v : res) {
        if (v == s || v == t) continue;
        bool low_side = false, high_side = false;
        for (int u : g[v]) low_side |= pos[u] < pos[v], high_side |= pos[u] > pos[v];
        if (!low_side || !high_side) return {};
    }
    return res;
}
