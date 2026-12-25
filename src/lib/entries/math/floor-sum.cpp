// SPDX-License-Identifier: MIT
// Title: Floor sum
// Description: sum of floor((a*i + b) / m), and of (a*i + b) mod m, for i in [0, n).
// Usage:
//   floorSum(4, 10, 6, 3)         // 0 + 0 + 1 + 2 = 3
//   modSum(4, 10, 6, 3)           // 3 + 9 + 5 + 1 = 18
//   0 <= n <= 1e12, 1 <= m <= 1e12, a and b of any sign; the result must fit in long long.
// Complexity: O(log m).
__int128 floorSumWide(__int128 n, __int128 m, __int128 a, __int128 b) {
    __int128 ra = (a % m + m) % m, rb = (b % m + m) % m;
    __int128 pairs = n * (n - 1) / 2;
    __int128 res = (a - ra) / m * pairs + (b - rb) / m * n;
    // here 0 <= ra, rb; each turn swaps the axes, as in Euclid's algorithm
    while (n > 0) {
        res += ra / m * (n * (n - 1) / 2) + rb / m * n;
        ra %= m, rb %= m;
        __int128 top = ra * n + rb;
        if (top < m) break;
        n = top / m, rb = top % m;
        swap(m, ra);
    }
    return res;
}

long long floorSum(long long n, long long m, long long a, long long b) {
    return (long long)floorSumWide(n, m, a, b);
}

long long modSum(long long n, long long m, long long a, long long b) {
    __int128 ra = (a % m + m) % m, rb = (b % m + m) % m;
    __int128 line = ra * ((__int128)n * (n - 1) / 2) + rb * n;
    return (long long)(line - m * floorSumWide(n, m, ra, rb));
}
