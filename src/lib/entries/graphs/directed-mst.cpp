// SPDX-License-Identifier: MIT
// arborescência mínima: Chu-Liu/Edmonds com heaps que se fundem e união com desfazer
optional<pair<long long, vector<int>>> directedMst(int n, int r, const vector<tuple<int, int, long long>>& edges) {
    int m = edges.size();
    vector<long long> key(m), lazy(m);
    vector<array<int, 2>> child(m, {-1, -1});  // um nó de skew heap por aresta
    auto push = [&](int x) {
        key[x] += lazy[x];
        for (int c : child[x])
            if (c >= 0) lazy[c] += lazy[x];
        lazy[x] = 0;
    };
    auto meld = [&](auto&& self, int a, int b) -> int {
        if (a < 0 || b < 0) return a < 0 ? b : a;
        push(a), push(b);
        if (key[b] < key[a]) swap(a, b);
        child[a] = {self(self, b, child[a][1]), child[a][0]};
        return a;
    };
    vector<int> heap(n, -1), up(n), sz(n, 1), joined;
    iota(up.begin(), up.end(), 0);
    auto find = [&](int v) {  // sem compressão, para poder desfazer
        while (up[v] != v) v = up[v];
        return v;
    };
    auto join = [&](int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return;
        if (sz[a] < sz[b]) swap(a, b);
        up[b] = a, sz[a] += sz[b], joined.push_back(b);
    };
    for (int e = 0; e < m; e++) {
        auto [a, b, w] = edges[e];
        key[e] = w;
        heap[b] = meld(meld, heap[b], e);
    }
    vector<int> seen(n, -1), in(n, -1), path;
    vector<tuple<int, int, vector<int>>> cycles;  // nó contraído, uniões antes dele, arestas do ciclo
    long long total = 0;
    seen[r] = n;
    for (int s = 0; s < n; s++) {
        path.clear();
        for (int u = find(s); seen[u] < 0;) {
            int e;
            do {  // descarta as arestas que ficaram dentro da componente
                e = heap[u];
                if (e < 0) return nullopt;
                push(e);
                heap[u] = meld(meld, child[e][0], child[e][1]);
            } while (find(get<0>(edges[e])) == u);
            total += key[e], in[u] = e;
            if (heap[u] >= 0) lazy[heap[u]] -= key[e];  // as outras passam a custar só a troca
            seen[u] = s, path.push_back(u);
            u = find(get<0>(edges[e]));
            if (seen[u] != s) continue;
            int before = joined.size(), merged = -1, w;
            vector<int> cycle;
            do {
                w = path.back(), path.pop_back();
                merged = meld(meld, merged, heap[w]);
                cycle.push_back(in[w]);
                join(u, w);
            } while (w != u);
            u = find(u);
            heap[u] = merged, seen[u] = -1;
            cycles.push_back({u, before, cycle});
        }
    }
    for (int i = (int)cycles.size() - 1; i >= 0; i--) {
        auto& [c, before, cycle] = cycles[i];
        int entry = in[c];
        while ((int)joined.size() > before) {
            int b = joined.back();
            joined.pop_back();
            sz[up[b]] -= sz[b], up[b] = b;
        }
        for (int e : cycle) in[find(get<1>(edges[e]))] = e;
        in[find(get<1>(edges[entry]))] = entry;  // a entrada quebra o ciclo
    }
    vector<int> parent(n, -1);
    for (int v = 0; v < n; v++)
        if (v != r) parent[v] = get<0>(edges[in[v]]);
    return pair{total, parent};
}
