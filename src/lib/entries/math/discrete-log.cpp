// SPDX-License-Identifier: MIT
// Title: Discrete logarithm
// Description: Smallest x >= 0 with a^x = b (mod m), baby-step giant-step; m need not be prime.
// Usage:
//   discreteLog(a, b, m)   // smallest x, or -1 if there is none; 1 <= m < 2^31; 0^0 = 1
// Complexity: O(sqrt(m)) expected time and memory.
// Verify: https://judge.yosupo.jp/problem/discrete_logarithm_mod
long long discreteLog(long long a, long long b, long long m) {
    a = (a % m + m) % m, b = (b % m + m) % m;
    // Peel common factors of a and m, until a is invertible: cur * a'^(x - k) = b (mod m).
    long long k = 0, cur = 1 % m;
    for (long long g; (g = gcd(a, m)) > 1; k++) {
        if (cur == b) return k;
        if (b % g) return -1;
        b /= g, m /= g;
        cur = cur * (a / g) % m;
    }
    if (cur % m == b % m) return k;
    a %= m;
    long long n = (long long)sqrtl((long double)m) + 1, step = 1;
    unordered_map<long long, long long> baby;  // b * a^j -> largest j
    baby.reserve(n * 2);
    for (long long j = 0, v = b; j < n; j++) {
        baby[v] = j;
        v = v * a % m;
        step = step * a % m;
    }
    for (long long i = 1; i <= n; i++) {  // cur * a^(i n) = b * a^j
        cur = cur * step % m;
        auto it = baby.find(cur);
        if (it != baby.end()) return k + i * n - it->second;
    }
    return -1;
}
