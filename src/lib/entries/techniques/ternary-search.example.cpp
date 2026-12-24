// SPDX-License-Identifier: MIT
int main() {
    vector<long long> a = {1, 4, 9, 9, 7, 2};  // the maximum is a plateau
    cout << ternarySearch(0, (int)a.size(), [&](int i) { return a[i]; }) << '\n';
    // vertex of a parabola, searched in [-100, 101)
    cout << ternarySearch(-100LL, 101LL, [](long long x) { return -(x - 7) * (x - 7); }) << '\n';
}
