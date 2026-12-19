// SPDX-License-Identifier: MIT
// Title: Trie
// Description: Multiset of words over a fixed alphabet, with word and prefix counts.
// Usage:
//   Trie<> t;                  // 'a'..'z'; Trie<2, '0'> for binary strings
//   t.insert(s);
//   t.erase(s)                 removes one copy; false if there is none
//   t.count(s)                 copies of s
//   t.countPrefix(p)           words that start with p
// Complexity: O(|s|) per operation; memory O(ALPHA * total length inserted).
template <int ALPHA = 26, char FIRST = 'a'> struct Trie {
    struct Node {
        array<int, ALPHA> next{};  // 0: no child, since the root is nobody's child
        int pass = 0, end = 0;     // words through this node, words ending here
    };
    vector<Node> t = vector<Node>(1);

    int walk(const string &s) const {  // node of s, or -1 if the path is missing
        int u = 0;
        for (char c : s) {
            u = t[u].next[c - FIRST];
            if (u == 0) return -1;
        }
        return u;
    }
    void insert(const string &s) {
        int u = 0;
        t[u].pass++;
        for (char c : s) {
            int v = t[u].next[c - FIRST];
            if (v == 0) {
                v = (int)t.size();
                t[u].next[c - FIRST] = v;  // before emplace_back, which may move the nodes
                t.emplace_back();
            }
            u = v;
            t[u].pass++;
        }
        t[u].end++;
    }
    bool erase(const string &s) {
        if (count(s) == 0) return false;
        int u = 0;
        t[u].pass--;
        for (char c : s) {
            u = t[u].next[c - FIRST];
            t[u].pass--;
        }
        t[u].end--;
        return true;
    }
    int count(const string &s) const {
        int u = walk(s);
        return u < 0 ? 0 : t[u].end;
    }
    int countPrefix(const string &p) const {
        int u = walk(p);
        return u < 0 ? 0 : t[u].pass;
    }
};
