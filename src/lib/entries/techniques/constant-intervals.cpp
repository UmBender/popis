// SPDX-License-Identifier: MIT
// Title: Constant intervals of a monotone function
// Description: Splits [lo, hi) into the maximal stretches where a monotone f keeps one value.
// Usage:
//   constantIntervals(lo, hi, f, g);  // f(long long) monotone, g(a, b, v): f is v on [a, b)
//   stretches come from left to right; hi - lo must fit in a long long; hi <= lo calls nothing
// Complexity: O(k log(n / k)) evaluations of f, n = hi - lo and k stretches; O(1) memory.
template <class F, class G> void constantIntervals(long long lo, long long hi, F f, G g) {
    for (long long a = lo; a < hi;) {
        auto v = f(a);
        long long last = a, step = 1;  // f(last) == v
        for (; step < hi - last && f(last + step) == v; step *= 2) last += step;  // gallop
        for (step /= 2; step > 0; step /= 2)                                     // then close in
            if (step < hi - last && f(last + step) == v) last += step;
        g(a, last + 1, v);
        a = last + 1;
    }
}
