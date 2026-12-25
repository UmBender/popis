// SPDX-License-Identifier: MIT
// Title: Lyndon factorization
// Description: Duval's split of a string into non-increasing Lyndon words.
// Usage:
//   vector<int> f = lyndonFactorization(s);  // starts of the factors, then |s|
//   s.substr(f[i], f[i + 1] - f[i]);         // factor i, for i + 1 < f.size()
// Complexity: O(n) time, O(n) memory for the result.
vector<int> lyndonFactorization(const string &s) {
    int n = (int)s.size();
    vector<int> start{0};
    for (int i = 0; i < n;) {
        // s[i..j) repeats a Lyndon word of length j - k, maybe ending in a prefix of it
        int j = i + 1, k = i;
        while (j < n && s[k] <= s[j]) {
            k = s[k] < s[j] ? i : k + 1;
            j++;
        }
        while (i <= k) {
            i += j - k;
            start.push_back(i);
        }
    }
    return start;
}
