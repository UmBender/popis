// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> iv = {{0, 3}, {2, 5}, {1, 7}, {6, 10}, {8, 10}};
    auto ids = intervalCover({0, 10}, iv);
    for (int i : *ids) cout << i << ' ';
    cout << '\n';
    cout << (intervalCover({0, 11}, iv) ? "coberto" : "impossivel") << '\n';
}
