// SPDX-License-Identifier: MIT
int main() {
    // Fibonacci: x / (1 - x - x^2)
    cout << bostanMori({0, 1}, {1, -1, -1}, 10) << ' ';
    cout << bostanMori({0, 1}, {1, -1, -1}, 1000000000000000000LL) << '\n';
}
