// SPDX-License-Identifier: MIT
// Title: Minimum of a modular progression
// Description: smallest (a*i + b) mod m for i in [0, n) and the first i that reaches it.
// Usage:
//   auto [value, i] = minModLinear(n, m, a, b);
//   minModLinear(5, 10, 7, 4)     // values 4 1 8 5 2: {1, 1}
//   1 <= n, m <= 1e18, a and b of any sign.
// Complexity: O(log m).
pair<long long, long long> minModLinear(long long n, long long m, long long a, long long b) {
    a = (a % m + m) % m;
    long long value = (b % m + m) % m, i = 0;
    if (a == 0) return {value, 0};
    // `up`: a step of upLen indices adds `up` to the value (mod m); `down`: one of downLen
    // indices subtracts `down`. Both are the best steps seen so far, as in Euclid's algorithm.
    long long up = a, upLen = 1, down = m - a, downLen = 1;
    while (value > 0 && downLen <= n - 1 - i) {
        if (down <= value) {
            long long times = min(value / down, (n - 1 - i) / downLen);
            i += times * downLen, value -= times * down;
        } else if (up == down) {
            break;  // both are gcd(a, m) > value: nothing smaller exists
        } else if (down > up) {
            long long times = min((down - value + up - 1) / up, (down - 1) / up);
            down -= times * up, downLen += times * upLen;
        } else {
            long long times = (up - 1) / down;
            up -= times * down, upLen += times * downLen;
        }
    }
    return {value, i};
}
