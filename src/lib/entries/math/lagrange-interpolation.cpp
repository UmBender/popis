// SPDX-License-Identifier: MIT
// Title: Lagrange interpolation at a point
// Description: Value at x of the polynomial of degree < n through n points, modulo a prime.
// Usage:
//   using Mint = ModInt<998244353>;
//   interpolateAt(xs, ys, x);   // any distinct abscissas xs[i] with values ys[i]
//   interpolateAt(ys, x);       // abscissas 0, 1, ..., n-1, with n <= mod
// Complexity: O(n^2) for any abscissas, O(n) for consecutive ones (plus the inversions).
template <class Mint> Mint interpolateAt(const vector<Mint>& xs, const vector<Mint>& ys, Mint x) {
    int n = (int)xs.size();
    Mint res = 0;
    for (int i = 0; i < n; i++) {
        Mint num = ys[i], den = 1;  // the i-th basis polynomial: 1 at xs[i], 0 at the others
        for (int j = 0; j < n; j++)
            if (j != i) num *= x - xs[j], den *= xs[i] - xs[j];
        res += num / den;
    }
    return res;
}

template <class Mint> Mint interpolateAt(const vector<Mint>& ys, Mint x) {
    int n = (int)ys.size();
    if (!n) return 0;
    vector<Mint> suf(n + 1, 1), ifact(n, 1);  // suf[i] = prod_{j >= i} (x - j)
    for (int i = n - 1; i >= 0; i--) suf[i] = suf[i + 1] * (x - Mint(i));
    for (int i = 1; i < n; i++) ifact[n - 1] *= i;
    ifact[n - 1] = ifact[n - 1].inv();
    for (int i = n - 1; i > 0; i--) ifact[i - 1] = ifact[i] * Mint(i);
    Mint res = 0, pre = 1;  // pre = prod_{j < i} (x - j)
    for (int i = 0; i < n; i++) {
        // the denominator is prod_{j != i} (i - j) = i! * (n-1-i)! * (-1)^(n-1-i)
        Mint term = ys[i] * pre * suf[i + 1] * ifact[i] * ifact[n - 1 - i];
        if ((n - 1 - i) % 2) res -= term;
        else res += term;
        pre *= x - Mint(i);
    }
    return res;
}
