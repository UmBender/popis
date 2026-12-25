// SPDX-License-Identifier: MIT
int main() {
    auto print = [](const vector<long long>& v) {
        for (long long x : v) cout << x << ' ';
        cout << '\n';
    };
    print(seriesInv({1, 998244352, 998244352}, 6));  // 1 / (1 - x - x^2): Fibonacci
    print(seriesExp(seriesLog({1, 3, 2}, 4), 4));    // back to 1 + 3x + 2x^2
    print(seriesPow({0, 1, 1}, 3, 7));               // x^3 (1 + x)^3
}
