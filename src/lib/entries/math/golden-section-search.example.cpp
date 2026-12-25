// SPDX-License-Identifier: MIT
int main() {
    auto f = [](double x) { return x + 4 / x; };
    double x = goldenSectionSearch(0.0, 10.0, f);
    cout << fixed << setprecision(4) << x << ' ' << f(x) << '\n';
}
