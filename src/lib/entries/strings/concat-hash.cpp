// SPDX-License-Identifier: MIT
// Title: Concatenable hash
// Description: Hash modulo 2^61 - 1, random base, of a string given by pieces: a monoid.
// Usage:
//   ConcatHash h;            // the empty string
//   ConcatHash c('x');       // one letter
//   h + c                    // concatenation (associative, not commutative)
//   a == b                   // same length and same hash
// Complexity: O(1) per operation.
struct ConcatHash {
    static constexpr uint64_t MOD = (1ULL << 61) - 1;

    static uint64_t mul(uint64_t a, uint64_t b) {
        __uint128_t p = (__uint128_t)a * b;
        uint64_t r = (uint64_t)(p >> 61) + (uint64_t)(p & MOD);
        return r >= MOD ? r - MOD : r;
    }
    // drawn once per run, so hashes of different pieces compare
    static uint64_t base() {
        static const uint64_t b = [] {
            mt19937_64 gen(chrono::steady_clock::now().time_since_epoch().count());
            return uniform_int_distribution<uint64_t>(257, MOD - 1)(gen);
        }();
        return b;
    }

    uint64_t h, pw;  // hash and base^len
    long long len;

    ConcatHash() : h(0), pw(1), len(0) {}
    // the + 1 keeps a zero byte from hashing like the empty string
    explicit ConcatHash(char c) : h((unsigned char)c + 1), pw(base()), len(1) {}

    ConcatHash operator+(const ConcatHash &other) const {
        ConcatHash out;
        out.h = (mul(h, other.pw) + other.h) % MOD;
        out.pw = mul(pw, other.pw);
        out.len = len + other.len;
        return out;
    }
    bool operator==(const ConcatHash &other) const { return len == other.len && h == other.h; }
};
