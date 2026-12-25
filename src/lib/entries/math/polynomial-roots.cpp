// SPDX-License-Identifier: MIT
// Title: Real roots of a polynomial
// Description: All real roots in [lo, hi], in order: between two roots of p' the polynomial is monotonic.
// Usage:
//   realRoots({-2, 0, 1}, 0, 10);   // x^2 - 2 in [0, 10]; p[i] multiplies x^i
// Complexity: O(n^3 I) time, O(n^2) memory, n = degree, I = 100 bisection steps.
vector<double> realRoots(const vector<double>& p, double lo, double hi) {
    int n = (int)p.size();
    while (n && p[n - 1] == 0) n--;
    if (n < 2 || lo > hi) return {};  // constant (or zero) polynomial
    auto f = [&](double x) {
        double r = 0;
        for (int i = n - 1; i >= 0; i--) r = r * x + p[i];
        return r;
    };
    vector<double> d(n - 1);
    for (int i = 1; i < n; i++) d[i - 1] = i * p[i];
    vector<double> cut = realRoots(d, lo, hi), res;
    cut.insert(cut.begin(), lo);
    cut.push_back(hi);
    auto add = [&](double x) {
        if (res.empty() || x > res.back()) res.push_back(x);
    };
    for (size_t i = 0; i + 1 < cut.size(); i++) {
        double l = cut[i], r = cut[i + 1], fl = f(l), fr = f(r);
        if (fl == 0) add(l);
        else if (fr != 0 && (fl < 0) != (fr < 0)) {  // exactly one root inside
            for (int it = 0; it < 100; it++) {
                double m = l + (r - l) / 2;
                ((f(m) < 0) == (fl < 0) ? l : r) = m;
            }
            add(l + (r - l) / 2);
        }
        if (fr == 0) add(r);
    }
    return res;
}
