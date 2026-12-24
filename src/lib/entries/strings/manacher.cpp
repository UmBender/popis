// SPDX-License-Identifier: MIT
// Title: Manacher
// Description: Radius of the longest odd and even palindrome at every center, in linear time.
// Usage:
//   Manacher m(s);
//   m.odd[i] >= 1: largest k with [i - k + 1, i + k) a palindrome
//   m.even[i] >= 0: largest k with [i - k, i + k) a palindrome (center between i - 1 and i)
//   m.isPalindrome(l, r);   // whether [l, r) is one, 0 <= l <= r <= |s|; empty counts
//   auto [l, r] = m.longest();   // the first longest palindrome, {0, 0} if s is empty
// Complexity: O(n) to build, O(1) per isPalindrome, O(n) for longest.
struct Manacher {
    int n;
    vector<int> odd, even;

    Manacher(const string &s) : n((int)s.size()), odd(n), even(n) {
        // [l, r) is the palindrome found so far that reaches furthest to the right
        for (int i = 0, l = 0, r = 0; i < n; i++) {
            int k = i < r ? min(odd[l + r - 1 - i], r - i) : 1;
            while (i - k >= 0 && i + k < n && s[i - k] == s[i + k]) k++;
            odd[i] = k;
            if (i + k > r) l = i - k + 1, r = i + k;
        }
        for (int i = 0, l = 0, r = 0; i < n; i++) {
            int k = i < r ? min(even[l + r - i], r - i) : 0;
            while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] == s[i + k]) k++;
            even[i] = k;
            if (i + k > r) l = i - k, r = i + k;
        }
    }

    bool isPalindrome(int l, int r) const {
        int len = r - l, c = l + len / 2;
        if (len % 2) return odd[c] > len / 2;
        return len == 0 || even[c] >= len / 2;
    }

    pair<int, int> longest() const {
        pair<int, int> best(0, 0);
        for (int i = 0; i < n; i++)
            for (auto [l, r] : {pair(i - even[i], i + even[i]), pair(i - odd[i] + 1, i + odd[i])})
                if (r - l > best.second - best.first) best = {l, r};
        return best;
    }
};
