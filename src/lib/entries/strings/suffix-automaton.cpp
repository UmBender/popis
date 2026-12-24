// SPDX-License-Identifier: MIT
// Title: Suffix automaton
// Description: Smallest automaton accepting the substrings of a text, with occurrence counts.
// Usage:
//   SuffixAutomaton a(s);             // s and every t: lowercase letters only
//   a.contains(t);                    // whether t is a substring of s
//   a.occurrences(t);                 // overlapping ones count; |s| + 1 for an empty t
//   a.distinctSubstrings();           // non-empty ones, long long
// Complexity: O(26 |s|) to build, O(|t|) per query, O(26 |s|) memory.
struct SuffixAutomaton {
    struct State {
        array<int, 26> next{};  // 0: no transition, since nothing leads to the root
        int len = 0, link = -1, count = 0;
    };
    vector<State> st;  // st[0] is the root

    SuffixAutomaton(const string &s) : st(1) {
        int n = (int)s.size(), last = 0;
        st.reserve(2 * n + 1);
        for (char ch : s) {
            int c = ch - 'a', cur = (int)st.size(), p = last;
            st.push_back({{}, st[last].len + 1, 0, 1});
            for (; p != -1 && !st[p].next[c]; p = st[p].link) st[p].next[c] = cur;
            if (p != -1) {
                int q = st[p].next[c];
                if (st[p].len + 1 == st[q].len) {
                    st[cur].link = q;
                } else {
                    // q also holds longer strings that do not end here: split it
                    int clone = (int)st.size();
                    st.push_back(st[q]);
                    st[clone].len = st[p].len + 1;
                    st[clone].count = 0;
                    for (; p != -1 && st[p].next[c] == q; p = st[p].link) st[p].next[c] = clone;
                    st[q].link = st[cur].link = clone;
                }
            }
            last = cur;
        }
        // counting sort by len, then push the end positions up the suffix links
        int m = (int)st.size();
        vector<int> first(n + 1), order(m);
        for (const State &x : st) first[x.len]++;
        partial_sum(first.begin(), first.end(), first.begin());
        for (int v = 0; v < m; v++) order[--first[st[v].len]] = v;
        for (int i = m - 1; i > 0; i--) st[st[order[i]].link].count += st[order[i]].count;
        st[0].count = n + 1;
    }

    // state reached by reading t, or -1 if t is not a substring
    int find(const string &t) const {
        int v = 0;
        for (char ch : t) {
            v = st[v].next[ch - 'a'];
            if (!v) return -1;
        }
        return v;
    }

    bool contains(const string &t) const { return find(t) >= 0; }

    int occurrences(const string &t) const {
        int v = find(t);
        return v < 0 ? 0 : st[v].count;
    }

    long long distinctSubstrings() const {
        long long total = 0;
        for (int v = 1; v < (int)st.size(); v++) total += st[v].len - st[st[v].link].len;
        return total;
    }
};
