// SPDX-License-Identifier: MIT
int main() {
    for (long long c : xorConv({1, 2, 3, 4}, {5, 6, 7, 8})) cout << c << ' ';
    cout << '\n';
    for (long long c : xorConv({1, -1}, {1, 1})) cout << c << ' ';
    cout << '\n';
}
