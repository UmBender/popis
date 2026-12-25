// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g = {{0, 1}, {0}, {1, 2}};  // left -> right
    auto [size, match] = kuhn(g, 3);
    cout << "emparelhamento: " << size << '\n';
    for (int v = 0; v < 3; v++)
        if (match[v] != -1) cout << 'L' << match[v] << " - R" << v << '\n';
}
