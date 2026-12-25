// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(6);
    for (auto [u, v] : {pair{0, 1}, {1, 2}, {1, 3}, {3, 4}, {3, 5}}) g[u].push_back(v), g[v].push_back(u);
    struct Sub {
        long long size, sum;  // vertices and sum of their distances
    };
    auto merge = [](Sub a, Sub b) { return Sub{a.size + b.size, a.sum + b.sum}; };
    auto addVertex = [](Sub acc, int) { return Sub{acc.size + 1, acc.sum}; };
    auto addEdge = [](Sub x, int, int) { return Sub{x.size, x.sum + x.size}; };
    vector<Sub> ans = reroot<Sub>(g, merge, Sub{0, 0}, addVertex, addEdge);
    for (int v = 0; v < (int)g.size(); v++) cout << "vértice " << v << ": soma " << ans[v].sum << '\n';
}
