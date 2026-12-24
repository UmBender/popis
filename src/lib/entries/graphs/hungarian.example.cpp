// SPDX-License-Identifier: MIT
int main() {
    vector<vector<long long>> a = {{4, 1, 3}, {2, 0, 5}, {3, 2, 2}};
    auto [cost, col] = hungarian(a);
    cout << "mínimo " << cost << ", colunas";
    for (int j : col) cout << ' ' << j;
    for (auto &row : a)
        for (auto &x : row) x = -x;
    cout << "\nmáximo " << -hungarian(a).first << '\n';
}
