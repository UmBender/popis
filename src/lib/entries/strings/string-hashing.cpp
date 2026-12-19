// SPDX-License-Identifier: MIT
// Title: String hashing
// Description: Polynomial hash modulo 2^61 - 1 with a random base; compares substrings in O(1).
// Usage:
//   StringHash h(s);
//   h.get(l, r)              hash of s[l, r); 0 if empty; comparable between instances
//   lcpLength(a, i, b, j)    longest common prefix of a's string from i and b's from j
// Complexity: O(n) to build, O(1) per get, O(log n) per lcpLength.
struct StringHash {
    static constexpr unsigned long long MOD = (1ULL << 61) - 1;

    static unsigned long long mul(unsigned long long a, unsigned long long b) {
        __uint128_t p = (__uint128_t)a * b;
        unsigned long long r = (unsigned long long)(p >> 61) + (unsigned long long)(p & MOD);
        return r >= MOD ? r - MOD : r;
    }
    // drawn once per run, so every instance uses the same one and hashes compare
    static unsigned long long base() {
        static const unsigned long long b = [] {
            mt19937_64 gen(chrono::steady_clock::now().time_since_epoch().count());
            return uniform_int_distribution<unsigned long long>(257, MOD - 1)(gen);
        }();
        return b;
    }

    vector<unsigned long long> h, pw;  // h[i]: hash of s[0, i); pw[i]: base^i
    explicit StringHash(const string &s) : h(s.size() + 1), pw(s.size() + 1, 1) {
        for (size_t i = 0; i < s.size(); i++) {
            // the + 1 keeps a zero byte apart from the empty string
            h[i + 1] = (mul(h[i], base()) + (unsigned char)s[i] + 1) % MOD;
            pw[i + 1] = mul(pw[i], base());
        }
    }
    int size() const { return (int)h.size() - 1; }
    unsigned long long get(int l, int r) const {
        unsigned long long x = h[r] + MOD - mul(h[l], pw[r - l]);
        return x >= MOD ? x - MOD : x;
    }
};

// binary search on the length: equal prefixes have equal hashes
int lcpLength(const StringHash &a, int i, const StringHash &b, int j) {
    int lo = 0, hi = min(a.size() - i, b.size() - j);
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;
        if (a.get(i, i + mid) == b.get(j, j + mid))
            lo = mid;
        else
            hi = mid - 1;
    }
    return lo;
}
