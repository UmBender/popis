// SPDX-License-Identifier: MIT
// Title: Subset convolution
// Description: c[s] = sum of a[t] * b[s \ t] over the subsets t of s, by sum over subsets in
//              layers of popcount.
// Usage:
//   subsetConvolution(a, b)   // same size, a power of 2 (or both empty); T = long long or ModInt
// Overflow: with long long, sum|a| * sum|b| must stay below 9.2e18.
// Complexity: O(B^2 * 2^B) time, O(B * 2^B) memory, for size 2^B.
// Verify: https://judge.yosupo.jp/problem/subset_convolution
template <class T>
vector<T> subsetConvolution(const vector<T>& a, const vector<T>& b) {
    int n = (int)a.size();
    if (n == 0) return {};
    int bits = __lg(n);
    auto transform = [n](vector<T>& v, bool inverse) {
        for (int h = 1; h < n; h *= 2)
            for (int s = 0; s < n; s++)
                if (s & h) {
                    if (inverse)
                        v[s] -= v[s ^ h];
                    else
                        v[s] += v[s ^ h];
                }
    };
    // fa[k] starts with the elements of a whose mask has k bits, then sums over subsets
    vector<vector<T>> fa(bits + 1, vector<T>(n)), fb = fa;
    for (int s = 0; s < n; s++) {
        fa[__builtin_popcount(s)][s] = a[s];
        fb[__builtin_popcount(s)][s] = b[s];
    }
    for (int k = 0; k <= bits; k++) transform(fa[k], false), transform(fb[k], false);
    vector<T> c(n);
    for (int k = 0; k <= bits; k++) {
        vector<T> layer(n);  // pairs whose sizes add up to k
        for (int i = 0; i <= k; i++)
            for (int s = 0; s < n; s++) layer[s] += fa[i][s] * fb[k - i][s];
        transform(layer, true);  // now only the pairs whose union is exactly s
        for (int s = 0; s < n; s++)
            if (__builtin_popcount(s) == k) c[s] = layer[s];  // union of size k: disjoint
    }
    return c;
}
