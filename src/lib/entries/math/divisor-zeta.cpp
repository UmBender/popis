// SPDX-License-Identifier: MIT
// Title: Sum over divisors and multiples (GCD and LCM convolutions)
// Description: sums over all divisors or multiples of each index, their inverses, and the GCD and
//              LCM convolutions, one prime at a time.
// Usage:
//   divisorSum(a)    // a[m] = sum of a[d], d | m; divisorSum(a, true) undoes it
//   multipleSum(a)   // a[d] = sum of a[m], d | m; multipleSum(a, true) undoes it
//   gcdConv(a, b)    // c[gcd(i, j)] += a[i] * b[j]
//   lcmConv(a, b)    // c[lcm(i, j)] += a[i] * b[j], dropping lcm > n
// Indices: size n + 1, index 0 is ignored; both vectors of a convolution have the same size.
// Overflow: in the convolutions, sum|a| * sum|b| must stay below 9.2e18.
// Complexity: O(n log log n) time, O(n) memory.
// Verify: https://judge.yosupo.jp/problem/gcd_convolution
vector<int> zetaPrimes(int n) {
    vector<int> primes;
    vector<bool> composite(max(n + 1, 0));
    for (int p = 2; p <= n; p++) {
        if (composite[p]) continue;
        primes.push_back(p);
        for (int m = p; m <= n - p; m += p) composite[m + p] = true;
    }
    return primes;
}

void divisorSum(vector<long long>& a, bool inverse = false) {
    int n = (int)a.size() - 1;
    for (int p : zetaPrimes(n)) {
        if (!inverse)  // upwards: a[k] is already summed when k * p reads it
            for (int k = 1; k <= n / p; k++) a[k * p] += a[k];
        else
            for (int k = n / p; k >= 1; k--) a[k * p] -= a[k];
    }
}

void multipleSum(vector<long long>& a, bool inverse = false) {
    int n = (int)a.size() - 1;
    for (int p : zetaPrimes(n)) {
        if (!inverse)  // downwards: a[k * p] is already summed when k reads it
            for (int k = n / p; k >= 1; k--) a[k] += a[k * p];
        else
            for (int k = 1; k <= n / p; k++) a[k] -= a[k * p];
    }
}

vector<long long> gcdConv(vector<long long> a, vector<long long> b) {
    multipleSum(a), multipleSum(b);
    for (size_t i = 0; i < a.size(); i++) a[i] *= b[i];
    multipleSum(a, true);
    if (!a.empty()) a[0] = 0;
    return a;
}

vector<long long> lcmConv(vector<long long> a, vector<long long> b) {
    divisorSum(a), divisorSum(b);
    for (size_t i = 0; i < a.size(); i++) a[i] *= b[i];
    divisorSum(a, true);
    if (!a.empty()) a[0] = 0;
    return a;
}
