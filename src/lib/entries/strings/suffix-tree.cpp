// SPDX-License-Identifier: MIT
// Title: Suffix tree
// Description: Compressed trie of all suffixes, built from the suffix array and the LCP array.
// Usage:
//   SuffixTree tree(s);      // nodes[0] is the root; no terminator character is added
//   tree.contains(t);        // is t a substring of s?
//   tree.occurrences(t);     // starts of t in s, increasing
//   Each node v != 0 is the string of length depth that ends with its edge s[l, r).
// Nodes: the root, the branching substrings and the end of every suffix (at most 2n).
// Complexity: O(n log n) build, O(|t| log A) search (A: alphabet size), O(n) memory.
struct SuffixTree {
    struct Node {
        int l, r;              // letters of the edge from the parent: s[l, r)
        int parent, depth;     // -1 at the root; letters from the root to the end of the edge
        int suffix;            // start of the suffix that ends at this node, or -1
        int lo, hi;            // suffixes of the subtree: sa[lo, hi)
        vector<int> children;  // by first letter
    };
    string s;
    vector<int> sa;
    vector<Node> nodes;

    explicit SuffixTree(const string &text) : s(text), sa(suffixArray(s)) {
        int n = (int)s.size();
        vector<int> lcp = lcpArray(s, sa);
        nodes.push_back({0, 0, -1, 0, -1, 0, n, {}});
        vector<int> path{0};  // from the root to the last suffix added
        for (int i = 0; i < n; i++) {
            int last = -1;
            while (nodes[path.back()].depth > lcp[i]) {
                last = path.back(), path.pop_back();
                nodes[last].hi = i;
            }
            if (nodes[path.back()].depth < lcp[i]) {  // split the edge above `last`
                int mid = (int)nodes.size(), top = path.back();
                nodes.push_back({0, 0, top, lcp[i], -1, nodes[last].lo, n, {last}});
                nodes[top].children.back() = mid;
                nodes[last].parent = mid;
                path.push_back(mid);
            }
            // sorted suffixes are never a prefix of the one before: the new one adds a node
            int leaf = (int)nodes.size();
            nodes.push_back({0, 0, path.back(), n - sa[i], sa[i], i, n, {}});
            nodes[path.back()].children.push_back(leaf);
            path.push_back(leaf);
        }
        for (int v = 1; v < (int)nodes.size(); v++) {
            Node &node = nodes[v];
            node.l = sa[node.lo] + nodes[node.parent].depth;
            node.r = sa[node.lo] + node.depth;
        }
    }

    bool contains(const string &t) const { return locate(t) >= 0; }

    vector<int> occurrences(const string &t) const {
        int v = locate(t);
        if (v < 0) return {};
        vector<int> starts(sa.begin() + nodes[v].lo, sa.begin() + nodes[v].hi);
        sort(starts.begin(), starts.end());
        return starts;
    }

private:
    // highest node whose string starts with t, or -1
    int locate(const string &t) const {
        int v = 0;
        for (size_t k = 0; k < t.size();) {
            const vector<int> &next = nodes[v].children;
            auto it = lower_bound(next.begin(), next.end(), t[k],
                                  [&](int u, char c) { return s[nodes[u].l] < c; });
            if (it == next.end()) return -1;
            v = *it;
            for (int i = nodes[v].l; i < nodes[v].r && k < t.size(); i++, k++)
                if (s[i] != t[k]) return -1;
        }
        return v;
    }
};
