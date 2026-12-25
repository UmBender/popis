// SPDX-License-Identifier: MIT
// Title: Maximum clique and independent set
// Description: Branch and bound that cuts with a greedy colouring of the candidates.
// Usage:
//   vector<bitset<N>> g(n);          // symmetric, no loops, n <= N
//   maximumClique(g)                 // vertices of one largest clique, increasing; empty if n == 0
//   maximumIndependentSet(g)         // the same on the complement graph
// Complexity: exponential; fast up to about 150 vertices, slower the denser the graph.
template <size_t N> vector<int> maximumClique(const vector<bitset<N>> &g) {
    int n = (int)g.size();
    vector<int> best, clique;
    auto expand = [&](auto &&self, const vector<int> &cand) -> void {
        // colour greedily: a clique takes at most one vertex of each colour
        vector<bitset<N>> used;
        vector<vector<int>> classes;
        for (int v : cand) {
            size_t c = 0;
            while (c < used.size() && (used[c] & g[v]).any()) c++;
            if (c == used.size()) used.emplace_back(), classes.emplace_back();
            used[c][v] = true, classes[c].push_back(v);
        }
        vector<int> order, colors;
        for (size_t c = 0; c < classes.size(); c++)
            for (int v : classes[c]) order.push_back(v), colors.push_back((int)c + 1);
        for (int i = (int)order.size() - 1; i >= 0; i--) {
            if (clique.size() + colors[i] <= best.size()) return;  // the bound only falls from here
            int v = order[i];
            vector<int> next;
            for (int j = 0; j < i; j++)
                if (g[v][order[j]]) next.push_back(order[j]);
            clique.push_back(v);
            if (clique.size() > best.size()) best = clique;
            self(self, next);
            clique.pop_back();
        }
    };
    vector<int> all(n);
    iota(all.begin(), all.end(), 0);
    // high degrees first: they get the low colours and are tried last
    stable_sort(all.begin(), all.end(), [&](int a, int b) { return g[a].count() > g[b].count(); });
    expand(expand, all);
    sort(best.begin(), best.end());
    return best;
}

template <size_t N> vector<int> maximumIndependentSet(const vector<bitset<N>> &g) {
    int n = (int)g.size();
    vector<bitset<N>> complement(n);
    for (int u = 0; u < n; u++)
        for (int v = 0; v < n; v++) complement[u][v] = u != v && !g[u][v];
    return maximumClique(complement);
}
