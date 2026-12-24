// SPDX-License-Identifier: MIT
// Title: Palindromic tree
// Description: One node per distinct palindromic substring, built letter by letter.
// Usage:
//   PalindromicTree p(s);             // or p; lowercase letters only
//   int v = p.add(c);                 // node of the longest palindromic suffix
//   p.t[v].len;                       // its length
//   p.t.size() - 2;                   // distinct non-empty palindromes
//   vector<int> occ = p.occurrences();  // occ[v] for v >= 2
// Complexity: O(26 n) time and memory for n letters; occurrences() is O(number of nodes).
struct PalindromicTree {
    struct Node {
        array<int, 26> next{};  // 0: no child, since no edge leads to a root
        int len = 0, link = 0, count = 0;  // count: times it is the longest palindromic suffix
    };
    vector<Node> t;  // t[0]: root of length -1; t[1]: the empty one; both link to 0
    string text;
    int last = 1;  // node of the longest palindromic suffix of text

    PalindromicTree(const string &s = "") : t(2) {
        t[0].len = -1;
        t.reserve(s.size() + 2);
        for (char c : s) add(c);
    }

    // longest suffix palindrome, from v down its links, that the last letter extends
    int fit(int v, int i) const {
        while (i - t[v].len - 1 < 0 || text[i - t[v].len - 1] != text[i]) v = t[v].link;
        return v;
    }

    int add(char c) {
        text += c;
        int i = (int)text.size() - 1, x = c - 'a';
        int p = fit(last, i);
        if (!t[p].next[x]) {
            Node node;
            node.len = t[p].len + 2;
            node.link = p ? t[fit(t[p].link, i)].next[x] : 1;
            t[p].next[x] = (int)t.size();
            t.push_back(node);
        }
        last = t[p].next[x];
        t[last].count++;
        return last;
    }

    vector<int> occurrences() const {
        vector<int> occ;
        for (const Node &node : t) occ.push_back(node.count);
        // a link always points to an older node
        for (int v = (int)t.size() - 1; v > 1; v--) occ[t[v].link] += occ[v];
        return occ;
    }
};
