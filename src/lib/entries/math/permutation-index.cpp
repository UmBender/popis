// SPDX-License-Identifier: MIT
// Title: Permutation index
// Description: lexicographic rank of a permutation of 0..n-1 and its inverse, in the factorial
//   number system.
// Usage:
//   permutationIndex({2, 0, 1})   // 4
//   permutationAt(3, 4)           // {2, 0, 1}
//   n <= 20; p is a permutation of 0..n-1; 0 <= k < n!.
// Complexity: O(n) for the index, O(n^2) for the inverse.
long long permutationIndex(const vector<int>& p) {
    int n = p.size();
    long long k = 0;
    unsigned used = 0;
    for (int i = 0; i < n; i++) {
        // digit: how many unused values are smaller than p[i]
        k = k * (n - i) + p[i] - __builtin_popcount(used & ((1u << p[i]) - 1));
        used |= 1u << p[i];
    }
    return k;
}
vector<int> permutationAt(int n, long long k) {
    vector<int> digit(n), rest(n), p;
    for (int i = n - 1; i >= 0; i--) digit[i] = k % (n - i), k /= n - i;
    iota(rest.begin(), rest.end(), 0);
    for (int d : digit) {
        p.push_back(rest[d]);
        rest.erase(rest.begin() + d);
    }
    return p;
}
