// SPDX-License-Identifier: MIT
// Title: Segmented sieve
// Description: the primes in [lo, hi) and the primes up to n, crossed out one cache-sized block
//   at a time.
// Usage:
//   segmentedSieve(100, 120)   // {101, 103, 107, 109, 113}
//   primesUpTo(10)             // {2, 3, 5, 7}
//   0 <= lo, hi <= 1e12; n <= 1e9.
// Complexity: O((hi - lo) log log hi + sqrt(hi)) time for short ranges, O(sqrt(hi) + block) memory
//   besides the answer.

// appends the primes in [lo, hi), lo >= 2; base holds the primes up to sqrt(hi - 1)
template <class T>
void sieveBlocks(long long lo, long long hi, const vector<int> &base, vector<T> &out) {
    const long long BLOCK = 1 << 15;
    vector<char> block(BLOCK);
    for (long long start = lo; start < hi; start += BLOCK) {
        long long end = min(hi, start + BLOCK);
        fill(block.begin(), block.end(), 1);
        for (long long p : base) {
            if (p * p >= end) break;
            long long first = max(p * p, (start + p - 1) / p * p);
            for (long long j = first; j < end; j += p) block[j - start] = 0;
        }
        for (long long x = start; x < end; x++)
            if (block[x - start]) out.push_back(x);
    }
}
vector<int> primesUpTo(int n) {
    vector<int> out;
    if (n >= 2) sieveBlocks(2, n + 1LL, primesUpTo((int)sqrtl(n)), out);
    return out;
}
vector<long long> segmentedSieve(long long lo, long long hi) {
    vector<long long> out;
    lo = max(lo, 2LL);
    if (lo < hi) sieveBlocks(lo, hi, primesUpTo((int)sqrtl(hi - 1)), out);
    return out;
}
