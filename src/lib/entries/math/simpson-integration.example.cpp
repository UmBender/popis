// SPDX-License-Identifier: MIT
int main() {
    auto wave = [](double x) { return sin(x); };
    auto quarter = [](double x) { return sqrt(max(0.0, 1 - x * x)); };
    cout << fixed << setprecision(6);
    cout << integrate(wave, 0, acos(-1.0), 100) << '\n';
    cout << 4 * integrateAdaptive(quarter, 0, 1, 1e-10) << '\n';
}
