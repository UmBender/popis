// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> edges = {{0, 1}, {1, 2}, {2, 0}, {0, 3}};
    auto color = edgeColoring(4, edges);
    for (int i = 0; i < (int)edges.size(); i++)
        cout << edges[i].first << " - " << edges[i].second << ": cor " << color[i] << '\n';
}
