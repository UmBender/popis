// SPDX-License-Identifier: MIT
// Title: Berlekamp-Massey
// Description: Shortest linear recurrence s[i] = sum c[j] * s[i-1-j] of a sequence, modulo a prime.
// Usage:
//   using Mint = ModInt<998244353>;
//   auto c = berlekampMassey(s);   // c.size() is the order L; trust it only with s.size() >= 2 L
// Complexity: O(n L) <= O(n^2) time, O(n) memory.
template <class Mint> vector<Mint> berlekampMassey(const vector<Mint>& s) {
    // cur is 1 - c[0] x - c[1] x^2 - ...; prev is cur as it was before the order last grew
    vector<Mint> cur = {1}, prev = {1};
    Mint prevError = 1;
    int len = 0, gap = 1;  // gap: terms read since prev was saved
    for (int i = 0; i < (int)s.size(); i++, gap++) {
        Mint error = s[i];
        for (int j = 1; j <= len; j++) error += cur[j] * s[i - j];
        if (error == Mint(0)) continue;
        vector<Mint> old = cur;
        Mint f = error / prevError;
        cur.resize(max(cur.size(), prev.size() + gap));
        for (int j = 0; j < (int)prev.size(); j++) cur[j + gap] -= f * prev[j];
        if (2 * len <= i) {
            len = i + 1 - len;
            prev = old, prevError = error, gap = 0;
        }
        cur.resize(len + 1);
    }
    vector<Mint> c(len);
    for (int j = 0; j < len; j++) c[j] = -cur[j + 1];
    return c;
}
