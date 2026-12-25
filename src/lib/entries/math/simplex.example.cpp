// SPDX-License-Identifier: MIT
int main() {
    // profit 3x + 5y with x <= 4, 2y <= 12, 3x + 2y <= 18
    Simplex lp({{1, 0}, {0, 2}, {3, 2}}, {4, 12, 18}, {3, 5});
    vector<double> x;
    double best = lp.solve(x);
    cout << fixed << setprecision(3) << best << ' ' << x[0] << ' ' << x[1] << '\n';
}
