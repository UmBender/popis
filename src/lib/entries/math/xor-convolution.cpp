// SPDX-License-Identifier: MIT
// Title: XOR convolution
// Description: c[i ^ j] += a[i] * b[j], by the Walsh-Hadamard transform, in long long.
// Usage:
//   xorConv(a, b)   // same size, a power of 2 (or both empty)
// Overflow: size * sum|a| * sum|b| must stay below 9.2e18 (the division by size comes last).
// Complexity: O(n log n) time, O(n) memory.
// Verify: https://judge.yosupo.jp/problem/bitwise_xor_convolution
vector<long long> xorConv(vector<long long> a, vector<long long> b) {
    int n = (int)a.size();
    auto transform = [n](vector<long long> &v) {
        for (int h = 1; h < n; h *= 2)
            for (int i = 0; i < n; i += 2 * h)
                for (int j = i; j < i + h; j++) {
                    long long x = v[j], y = v[j + h];
                    v[j] = x + y;
                    v[j + h] = x - y;
                }
    };
    transform(a), transform(b);
    for (int i = 0; i < n; i++) a[i] *= b[i];
    transform(a);  // the transform is its own inverse, up to a factor n
    for (auto &x : a) x /= n;
    return a;
}
