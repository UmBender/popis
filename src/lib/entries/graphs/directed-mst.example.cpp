// SPDX-License-Identifier: MIT
int main() {
    vector<tuple<int, int, long long>> edges = {{0, 1, 8}, {0, 2, 10}, {1, 2, 2}, {2, 1, 1}, {1, 3, 4}, {3, 0, -5}};
    auto tree = directedMst(4, 0, edges);
    cout << "custo: " << tree->first << "\npais:";
    for (int p : tree->second) cout << ' ' << p;
    cout << "\nraiz 3 sem a aresta 3-0: " << (directedMst(4, 3, {{0, 1, 8}}) ? "existe" : "não existe") << '\n';
}
