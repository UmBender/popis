// SPDX-License-Identifier: MIT
// Title: Simpson integration
// Description: Numerical integral of f from a to b, with fixed steps or adaptive.
// Usage:
//   double s = integrate(f, a, b, 1000);          // 1000 parabolas, 2001 evaluations
//   double t = integrateAdaptive(f, a, b, 1e-9);  // absolute error target
// Complexity: O(n) evaluations fixed; adaptive: as many as f needs, depth at most `depth`.
template <class F> double integrate(F f, double a, double b, int n) {
    double h = (b - a) / (2 * n), sum = f(a) + f(b);
    for (int i = 1; i < 2 * n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
    return sum * h / 3;
}

template <class F>
double integrateAdaptive(F f, double a, double b, double eps, int depth = 40) {
    auto rec = [&](auto&& self, double lo, double hi, double flo, double fmid, double fhi,
                   double whole, double tol, int left) -> double {
        double mid = (lo + hi) / 2, fl = f((lo + mid) / 2), fr = f((mid + hi) / 2);
        double half1 = (mid - lo) / 6 * (flo + 4 * fl + fmid);
        double half2 = (hi - mid) / 6 * (fmid + 4 * fr + fhi);
        double diff = half1 + half2 - whole;
        // the error of the two halves is about diff / 15
        if (left <= 0 || fabs(diff) <= 15 * tol) return half1 + half2 + diff / 15;
        return self(self, lo, mid, flo, fl, fmid, half1, tol / 2, left - 1) +
               self(self, mid, hi, fmid, fr, fhi, half2, tol / 2, left - 1);
    };
    double fa = f(a), fm = f((a + b) / 2), fb = f(b);
    return rec(rec, a, b, fa, fm, fb, (b - a) / 6 * (fa + 4 * fm + fb), eps, depth);
}
