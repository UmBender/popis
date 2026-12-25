// SPDX-License-Identifier: MIT
// Title: Maximal cliques
// Description: Calls f once for every maximal clique (Bron-Kerbosch with pivot).
// Usage:
//   vector<bitset<N>> g(n);                  // symmetric, no loops, n <= N
//   maximalCliques(g, [&](const vector<int> &c) { ... });  // c is reused: copy it to keep it
//   no vertices: f is never called; an isolated vertex is a maximal clique by itself
// Complexity: O(3^(n/3)) search nodes, O(n) words of work in each.
template <size_t N, class F> void maximalCliques(const vector<bitset<N>> &g, F f) {
    int n = (int)g.size();
    vector<int> clique;
    // p: vertices that can still grow the clique; x: the ones already tried
    auto grow = [&](auto &&self, bitset<N> p, bitset<N> x) -> void {
        if (p.none()) {
            if (x.none()) f(as_const(clique));
            return;
        }
        int pivot = -1;
        size_t most = 0;
        for (int v = 0; v < n; v++)
            if ((p[v] || x[v]) && (pivot == -1 || (p & g[v]).count() > most)) pivot = v, most = (p & g[v]).count();
        // a maximal clique holds the pivot or a non-neighbour of it
        bitset<N> branch = p & ~g[pivot];
        for (int v = 0; v < n; v++) {
            if (!branch[v]) continue;
            clique.push_back(v);
            self(self, p & g[v], x & g[v]);
            clique.pop_back();
            p[v] = false, x[v] = true;
        }
    };
    bitset<N> all;
    for (int v = 0; v < n; v++) all[v] = true;
    if (n > 0) grow(grow, all, bitset<N>());
}
