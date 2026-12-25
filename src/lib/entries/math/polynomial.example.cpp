// SPDX-License-Identifier: MIT
int main() {
    Polynomial<double> p({2, -3, 1});  // x^2 - 3x + 2
    cout << p.eval(3) << ' ' << p.derivative().eval(3) << ' ';
    cout << p.integral().derivative().eval(3) << '\n';
    auto [quot, rest] = p.divRoot(1);  // x - 2, rest 0
    cout << quot.eval(0) << ' ' << rest << '\n';
    auto [d, m] = (p * p + Polynomial<double>({5})).divmod(p);
    cout << d.eval(0) << ' ' << m.eval(0) << '\n';
}
