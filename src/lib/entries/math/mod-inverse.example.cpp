// SPDX-License-Identifier: MIT
int main() {
    long long x, y, g = egcd(10, 17, x, y);
    cout << g << " = 10*(" << x << ") + 17*(" << y << ")\n";
    cout << invMod(10, 17) << ' ' << invMod(6, 9) << '\n';
}
