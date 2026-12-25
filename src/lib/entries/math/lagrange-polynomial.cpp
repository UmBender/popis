// SPDX-License-Identifier: MIT
// Title: Interpolating polynomial
// Description: Coefficients of the polynomial of degree < n through n points, modulo a prime.
// Usage:
//   using Mint = ModInt<998244353>;
//   auto a = interpolate(xs, ys);   // distinct xs; a[0] + a[1] x + ... + a[n-1] x^(n-1)
// Complexity: O(n^2) time, O(n) memory.
template <class Mint> vector<Mint> interpolate(const vector<Mint>& xs, const vector<Mint>& ys) {
    int n = (int)xs.size();
    vector<Mint> all(n + 1), res(n), q(n);
    all[0] = 1;
    for (int i = 0; i < n; i++)  // all *= (x - xs[i]), from the top so all[j-1] is still the old one
        for (int j = i + 1; j >= 0; j--) all[j] = (j ? all[j - 1] : Mint(0)) - xs[i] * all[j];
    for (int i = 0; i < n; i++) {
        Mint carry = 0, den = 0;
        for (int j = n - 1; j >= 0; j--) q[j] = carry = all[j + 1] + xs[i] * carry;  // all / (x - xs[i])
        for (int j = n - 1; j >= 0; j--) den = den * xs[i] + q[j];                  // q(xs[i])
        Mint w = ys[i] / den;
        for (int j = 0; j < n; j++) res[j] += w * q[j];
    }
    return res;
}
