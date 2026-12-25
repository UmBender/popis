// SPDX-License-Identifier: MIT
int main() {
    auto x = distinctIntegers({{1, 4}, {1, 2}, {2, 4}, {1000000000000, 1000000000001}});
    for (long long v : *x) cout << v << ' ';
    cout << '\n';
    // three intervals, two integers
    cout << (distinctIntegers({{5, 7}, {5, 7}, {6, 7}}) ? "ok" : "impossivel") << '\n';
}
