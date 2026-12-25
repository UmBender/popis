#include "test.h"
#include "strings/suffix-array.cpp"
#include "strings/suffix-tree.cpp"

// naive side: direct search, position by position
vector<int> bruteStarts(const string &s, const string &t) {
    vector<int> out;
    for (int i = 0; i < (int)s.size(); i++)
        if (s.compare(i, t.size(), t) == 0) out.push_back(i);
    return out;
}

// every non-empty substring of s
set<string> substrings(const string &s) {
    set<string> out;
    for (size_t i = 0; i < s.size(); i++)
        for (size_t len = 1; i + len <= s.size(); len++) out.insert(s.substr(i, len));
    return out;
}

void check(const string &s) {
    int n = (int)s.size();
    SuffixTree tree(s);
    set<string> all = substrings(s);

    // the nodes are the root, the branching substrings and the suffixes, each once
    set<string> want{""};
    for (const string &w : all) {
        set<char> next;
        for (int i : bruteStarts(s, w))
            if (i + w.size() < s.size()) next.insert(s[i + w.size()]);
        bool isSuffix = s.compare(n - w.size(), w.size(), w) == 0;
        if (isSuffix || next.size() >= 2) want.insert(w);
    }

    CHECK_EQ(tree.nodes.size(), want.size());
    CHECK_EQ(tree.nodes[0].parent, -1);
    CHECK_EQ(tree.nodes[0].depth, 0);
    CHECK_EQ(tree.nodes[0].r - tree.nodes[0].l, 0);
    CHECK_EQ((int)tree.sa.size(), n);
    vector<string> word(tree.nodes.size());
    vector<int> order{0};
    size_t letters = 0;
    for (size_t at = 0; at < order.size() && at < tree.nodes.size(); at++) {
        int v = order[at];
        const auto &node = tree.nodes[v];
        char last = 0;
        for (size_t c = 0; c < node.children.size(); c++) {
            int u = node.children[c];
            const auto &child = tree.nodes[u];
            CHECK_EQ(child.parent, v);
            CHECK(0 <= child.l && child.l < child.r && child.r <= n);
            CHECK_EQ(child.depth, node.depth + child.r - child.l);
            CHECK(c == 0 || last < s[child.l]);  // children in letter order
            last = s[child.l];
            word[u] = word[v] + s.substr(child.l, child.r - child.l);
            letters += child.r - child.l;
            order.push_back(u);
        }
    }
    CHECK_EQ(order.size(), tree.nodes.size());
    CHECK_EQ(letters, all.size());  // each distinct substring is one letter of one edge
    CHECK_EQ(set<string>(word.begin(), word.end()), want);
    for (size_t v = 0; v < tree.nodes.size(); v++) {
        const auto &node = tree.nodes[v];
        const string &w = word[v];
        bool isSuffix = !w.empty() && s.compare(n - w.size(), w.size(), w) == 0;
        CHECK_EQ(node.suffix, isSuffix ? n - (int)w.size() : -1);
        CHECK(0 <= node.lo && node.lo <= node.hi && node.hi <= n);
        vector<int> below(tree.sa.begin() + node.lo, tree.sa.begin() + node.hi);
        sort(below.begin(), below.end());
        CHECK_EQ(below, bruteStarts(s, w));
    }

    // every substring, and near misses of each one
    vector<string> patterns{""};
    for (const string &w : all) {
        patterns.push_back(w);
        for (char c : {'a', 'b', 'd'}) patterns.push_back(w + c);
        string other = w;
        other[test::rnd(0, (int)w.size() - 1)] = char('a' + test::rnd(0, 3));
        patterns.push_back(other);
    }
    patterns.push_back(s + s + "a");
    for (const string &t : patterns) {
        vector<int> starts = bruteStarts(s, t);
        CHECK_EQ(tree.contains(t), t.empty() || !starts.empty());
        CHECK_EQ(tree.occurrences(t), starts);
    }
}

string randomWord(int maxLen, int k) {
    string s((int)test::rnd(0, maxLen), 'a');
    for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
    return s;
}

int main() {
    check("");
    check("a");
    check("aaaaaaa");  // every suffix is a prefix of the longer ones
    check("abcde");
    check("banana");
    check("mississippi");
    check("abaababaabaab");
    for (int len = 1; len <= 7; len++)
        for (int mask = 0; mask < (1 << len); mask++) {
            string s;
            for (int i = 0; i < len; i++) s += char('a' + (mask >> i & 1));
            check(s);
        }
    for (int it = 0; it < 300; it++) check(randomWord(30, (int)test::rnd(1, 4)));

    // long input with a known answer: a path, one node per suffix
    int n = 100000;
    SuffixTree tree(string(n, 'a'));
    CHECK_EQ((int)tree.nodes.size(), n + 1);
    CHECK(tree.contains(string(n, 'a')));
    CHECK(!tree.contains(string(n + 1, 'a')));
    CHECK_EQ((int)tree.occurrences("a").size(), n);
    CHECK_EQ(tree.occurrences(string(n - 1, 'a')), (vector<int>{0, 1}));
}
