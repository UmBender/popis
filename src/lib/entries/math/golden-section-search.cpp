// SPDX-License-Identifier: MIT
// Title: Golden section search
// Description: The real x in [lo, hi] that minimizes a unimodal f, one evaluation per step.
// Usage:
//   double x = goldenSectionSearch(0.0, 10.0, [](double x) { return x + 4 / x; });
//   // to maximize, return -f(x)
// Complexity: O(1) memory, 102 evaluations of f.
template <class F> double goldenSectionSearch(double lo, double hi, F f) {
    const double r = (sqrt(5.0) - 1) / 2;  // each step keeps this fraction of the interval
    double x = hi - r * (hi - lo), y = lo + r * (hi - lo);
    double fx = f(x), fy = f(y);
    for (int it = 0; it < 100; it++) {
        if (fx < fy) {  // the minimum is left of y; the old x is the new y
            hi = y, y = x, fy = fx;
            x = hi - r * (hi - lo), fx = f(x);
        } else {
            lo = x, x = y, fx = fy;
            y = lo + r * (hi - lo), fy = f(y);
        }
    }
    return (lo + hi) / 2;
}
