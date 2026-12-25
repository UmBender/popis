// SPDX-License-Identifier: MIT
// Title: Sums of phi and mu
// Description: sum of phi(i) and of mu(i) for i in [1, n], by a sieve up to b and quotient blocks.
// Usage:
//   TotientMobiusSums s(5000000);  // sieve limit b >= 0, ideally about n^(2/3)
//   s.phi(n)                       // __int128, phi(0) = 0
//   s.mobius(n)                    // long long, mobius(0) = 0
//   n <= 1e11; answers are memoized across calls.
// Complexity: O(b + n / sqrt(b)), which is O(n^(2/3)) for b = n^(2/3).
struct TotientMobiusSums {
    int limit;
    vector<long long> smallPhi, smallMu;
    unordered_map<long long, __int128> bigPhi;
    unordered_map<long long, long long> bigMu;

    explicit TotientMobiusSums(int b) : limit(b), smallPhi(b + 1), smallMu(b + 1) {
        vector<int> f = phiTable(b), g = mobiusTable(b);
        for (int i = 1; i <= b; i++) smallPhi[i] = smallPhi[i - 1] + f[i], smallMu[i] = smallMu[i - 1] + g[i];
    }

    // sum over d of phi(n / d) = n (n + 1) / 2
    __int128 phi(long long n) {
        if (n <= limit) return smallPhi[n];
        if (auto it = bigPhi.find(n); it != bigPhi.end()) return it->second;
        __int128 res = (__int128)n * (n + 1) / 2;
        for (long long l = 2, r; l <= n; l = r + 1) {
            r = n / (n / l);  // every d in [l, r] has the same quotient
            res -= (r - l + 1) * phi(n / l);
        }
        return bigPhi[n] = res;
    }

    // sum over d of mobius(n / d) = 1
    long long mobius(long long n) {
        if (n <= limit) return smallMu[n];
        if (auto it = bigMu.find(n); it != bigMu.end()) return it->second;
        long long res = 1;
        for (long long l = 2, r; l <= n; l = r + 1) {
            r = n / (n / l);
            res -= (r - l + 1) * mobius(n / l);
        }
        return bigMu[n] = res;
    }
};
