// SPDX-License-Identifier: MIT
int main() {
    // 0 and 1 are joined to every other vertex of {2, 3, 4}
    vector<vector<int>> g = {{2, 3, 4}, {2, 3, 4}, {0, 1}, {0, 1}, {0, 1}};
    auto comps = complementComponents(g);
    cout << "componentes no complementar: " << comps.size() << '\n';
    for (auto &c : comps) {
        sort(c.begin(), c.end());
        for (int v : c) cout << v << ' ';
        cout << '\n';
    }
}
