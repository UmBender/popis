// SPDX-License-Identifier: MIT
int main() {
    vector<int> a = {5, 2, 4, 1, 3};
    for (int p : cartesianTree(a)) cout << p << ' ';
    cout << '\n';
    for (int p : cartesianTree(a, greater<int>())) cout << p << ' ';
    cout << '\n';
}
