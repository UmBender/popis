// SPDX-License-Identifier: MIT
int main() {
    cout << fixed << setprecision(4);
    // (x - 1) (x - 2) (x + 3) = x^3 - 7x + 6
    for (double x : realRoots({6, -7, 0, 1}, -10, 10)) cout << x << ' ';
    cout << '\n';
    for (double x : realRoots({-2, 0, 1}, 0, 10)) cout << x << '\n';
}
