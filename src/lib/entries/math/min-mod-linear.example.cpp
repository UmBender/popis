// SPDX-License-Identifier: MIT
int main() {
    auto [value, i] = minModLinear(5, 10, 7, 4);
    cout << value << ' ' << i << '\n';
    auto [low, at] = minModLinear(1000000, 1000000007, 123456789, 987654321);
    cout << low << ' ' << at << '\n';
}
