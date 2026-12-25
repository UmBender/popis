// SPDX-License-Identifier: MIT
// Title: Longest common substring
// Description: Longest string that appears contiguously in both a and b.
// Usage:
//   CommonSubstring r = longestCommonSubstring(a, b);  // lowercase letters only
//   a.substr(r.startA, r.len);        // equals b.substr(r.startB, r.len)
// Ties: the match that ends first in b, at its first occurrence in a. {0, 0, 0} if none.
// Complexity: O(26 |a| + |b|) time, O(26 |a|) memory.
struct CommonSubstring {
    int len, startA, startB;
};

CommonSubstring longestCommonSubstring(const string &a, const string &b) {
    SuffixAutomaton sam(a);
    // where the strings of each state first end in a
    vector<int> firstEnd(sam.st.size(), -1);
    for (int i = 0, v = 0; i < (int)a.size(); i++) {
        v = sam.st[v].next[a[i] - 'a'];
        // a state that already has an end has ancestors that have one too
        for (int u = v; u > 0 && firstEnd[u] < 0; u = sam.st[u].link) firstEnd[u] = i;
    }
    CommonSubstring best{0, 0, 0};
    // v, len: the longest suffix of the letters of b read so far that occurs in a
    for (int j = 0, v = 0, len = 0; j < (int)b.size(); j++) {
        int c = b[j] - 'a';
        while (v && !sam.st[v].next[c]) {
            v = sam.st[v].link;
            len = sam.st[v].len;
        }
        if (sam.st[v].next[c]) {
            v = sam.st[v].next[c];
            len++;
        }
        if (len > best.len) best = {len, firstEnd[v] - len + 1, j - len + 1};
    }
    return best;
}
