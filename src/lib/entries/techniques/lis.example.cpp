// SPDX-License-Identifier: MIT
int main() {
    vector<int> a{3, 1, 4, 1, 5, 9, 2};
    for (int i : lis(a)) cout << a[i] << ' ';
    cout << '\n';
    for (int len : lisEnding(a)) cout << len << ' ';
    cout << '\n';
}
