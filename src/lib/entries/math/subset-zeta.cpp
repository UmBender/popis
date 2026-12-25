// SPDX-License-Identifier: MIT
// Title: Sum over subsets (zeta and Möbius transforms)
// Description: sums over all subsets or supersets of each mask, their inverses, and the OR and
//              AND convolutions.
// Usage:
//   subsetSum(a)          // a[s] = sum of a[t], t subset of s; subsetSum(a, true) undoes it
//   supersetSum(a)        // a[s] = sum of a[t], t superset of s; supersetSum(a, true) undoes it
//   orConv(a, b)          // c[i | j] += a[i] * b[j]
//   andConv(a, b)         // c[i & j] += a[i] * b[j]
// Sizes: a power of 2 (or empty); both vectors of a convolution have the same size.
// Overflow: in the convolutions, sum|a| * sum|b| must stay below 9.2e18.
// Complexity: O(B * 2^B) time for size 2^B, O(1) extra memory in the sums.
// Verify: https://judge.yosupo.jp/problem/bitwise_and_convolution
void subsetSum(vector<long long>& a, bool inverse = false) {
    int n = (int)a.size();
    for (int h = 1; h < n; h *= 2)  // one bit at a time
        for (int s = 0; s < n; s++)
            if (s & h) a[s] += inverse ? -a[s ^ h] : a[s ^ h];
}

void supersetSum(vector<long long>& a, bool inverse = false) {
    int n = (int)a.size();
    for (int h = 1; h < n; h *= 2)
        for (int s = 0; s < n; s++)
            if (!(s & h)) a[s] += inverse ? -a[s | h] : a[s | h];
}

vector<long long> orConv(vector<long long> a, vector<long long> b) {
    subsetSum(a), subsetSum(b);
    for (size_t s = 0; s < a.size(); s++) a[s] *= b[s];
    subsetSum(a, true);
    return a;
}

vector<long long> andConv(vector<long long> a, vector<long long> b) {
    supersetSum(a), supersetSum(b);
    for (size_t s = 0; s < a.size(); s++) a[s] *= b[s];
    supersetSum(a, true);
    return a;
}
