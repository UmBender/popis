// SPDX-License-Identifier: MIT
int main() {
    auto tree = [](int n, vector<pair<int, int>> edges) {
        vector<vector<int>> g(n);
        for (auto [u, v] : edges) g[u].push_back(v), g[v].push_back(u);
        return g;
    };
    auto g = tree(6, {{0, 1}, {0, 2}, {1, 3}, {1, 4}, {2, 5}});
    auto h = tree(6, {{5, 4}, {5, 3}, {4, 2}, {3, 1}, {3, 0}});
    auto path = tree(6, {{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 5}});
    TreeIsomorphism iso;
    vector<int> cls = iso.classify(g, 0);
    cout << "folhas na mesma classe: " << (cls[3] == cls[5] ? "sim" : "não") << '\n';
    cout << "g e h: " << (iso.isomorphic(g, h) ? "isomorfas" : "diferentes") << '\n';
    cout << "g e caminho: " << (iso.isomorphic(g, path) ? "isomorfas" : "diferentes") << '\n';
}
