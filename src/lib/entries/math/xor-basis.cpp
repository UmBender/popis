// SPDX-License-Identifier: MIT
// Title: XOR basis
// Description: Basis over GF(2) of 64-bit values, kept fully reduced: membership, maximum XOR, k-th value.
// Usage:
//   XorBasis s;
//   s.insert(x);        // true if x was not yet a XOR of the values already inserted
//   s.contains(x);      // is x the XOR of some subset? the empty subset gives 0
//   s.maxXor();         // largest value of the set; maxXor(x): largest x ^ y, y in the set
//   s.rank();           // the set has 2^rank() distinct values
//   s.kth(k);           // k-th smallest value of the set, 0 <= k < 2^rank()
// Complexity: O(64) per operation, O(64) memory.
struct XorBasis {
    // b[i] has highest bit i (or is 0), and no other vector has bit i set.
    uint64_t b[64] = {};
    int r = 0;
    uint64_t reduce(uint64_t x) const {
        for (int i = 63; i >= 0; i--)
            if (x >> i & 1) x ^= b[i];
        return x;
    }
    bool insert(uint64_t x) {
        x = reduce(x);
        if (!x) return false;
        int p = 63 - __builtin_clzll(x);
        for (int i = p + 1; i < 64; i++)
            if (b[i] >> p & 1) b[i] ^= x;
        b[p] = x;
        r++;
        return true;
    }
    bool contains(uint64_t x) const { return reduce(x) == 0; }
    uint64_t maxXor(uint64_t x = 0) const {
        for (int i = 63; i >= 0; i--)
            if (!(x >> i & 1)) x ^= b[i];
        return x;
    }
    int rank() const { return r; }
    uint64_t kth(uint64_t k) const {
        uint64_t x = 0;
        for (int i = 0; i < 64; i++)
            if (b[i]) {
                if (k & 1) x ^= b[i];
                k >>= 1;
            }
        return x;
    }
};
