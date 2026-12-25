// SPDX-License-Identifier: MIT
// Title: Integer ternary search
// Description: Index in [lo, hi) that maximizes a function that rises and then falls.
// Usage:
//   auto f = [&](int i) -> long long { ... };
//   ternarySearch(0, n, f)   // first index with the largest value; hi when lo >= hi
//   f: strictly increasing, one plateau allowed at the maximum only, then strictly decreasing.
// Complexity: O(log(hi - lo)) calls of f.
template <class T, class F>
T ternarySearch(T lo, T hi, F f) {
    if (lo >= hi) return hi;
    T last = hi - 1;  // the answer is in [lo, last]
    while (lo < last) {
        T m = lo + (last - lo) / 2;
        if (f(m) < f(m + 1))
            lo = m + 1;  // still climbing
        else
            last = m;  // on the plateau or already falling
    }
    return lo;
}
