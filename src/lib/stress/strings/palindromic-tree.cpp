#include "test.h"
#include "strings/palindromic-tree.cpp"

bool brutePalindrome(const string &s) { return s == string(s.rbegin(), s.rend()); }

// the longest palindromic suffix of s with at most maxLen letters
string palSuffix(const string &s, int maxLen) {
    for (int len = maxLen; len > 0; len--)
        if (brutePalindrome(s.substr(s.size() - len))) return s.substr(s.size() - len);
    return "";
}

// the word of each node, read off the edges: a child is c + parent + c
vector<string> spell(const PalindromicTree &p) {
    vector<string> word(p.t.size());
    for (int v = 0; v < (int)p.t.size(); v++)
        for (int c = 0; c < 26; c++) {
            int u = p.t[v].next[c];
            if (!u) continue;
            CHECK(u > v && u < (int)p.t.size());
            char ch = char('a' + c);
            word[u] = v == 0 ? string(1, ch) : ch + word[v] + ch;
        }
    return word;
}

// naive side: every substring that reads the same both ways, with how often it shows up
void check(const PalindromicTree &p, const string &s) {
    int n = (int)s.size();
    map<string, int> want;
    for (int l = 0; l < n; l++)
        for (int len = 1; l + len <= n; len++)
            if (brutePalindrome(s.substr(l, len))) want[s.substr(l, len)]++;

    CHECK_EQ(p.t.size(), want.size() + 2);
    CHECK_EQ(p.t[0].len, -1);
    CHECK_EQ(p.t[1].len, 0);
    CHECK_EQ(p.t[0].link, 0);
    CHECK_EQ(p.t[1].link, 0);
    vector<string> word = spell(p);
    vector<int> occ = p.occurrences();
    CHECK_EQ(occ.size(), p.t.size());
    set<string> seen;
    for (int v = 2; v < (int)p.t.size(); v++) {
        CHECK(want.count(word[v]));
        CHECK(seen.insert(word[v]).second);
        CHECK_EQ(p.t[v].len, (int)word[v].size());
        CHECK_EQ(occ[v], want[word[v]]);
        int link = p.t[v].link;
        CHECK(link >= 1 && link < v);
        CHECK_EQ(word[link], palSuffix(word[v], (int)word[v].size() - 1));
    }
}

// grows the tree letter by letter, asking for the counts in the middle of the string
void checkOnline(const string &s) {
    PalindromicTree p;
    check(p, "");
    for (int i = 0; i < (int)s.size(); i++) {
        int before = (int)p.t.size();
        int v = p.add(s[i]);
        CHECK(v >= 2 && v <= before);  // a new palindrome takes the next index
        CHECK_EQ((int)p.t.size(), before + (v == before));
        CHECK_EQ(spell(p)[v], palSuffix(s.substr(0, i + 1), i + 1));
        if (test::rnd(0, 3) == 0) check(p, s.substr(0, i + 1));
    }
    check(p, s);
    check(PalindromicTree(s), s);
}

// every word over the first k letters with at most maxLen of them
vector<string> words(int k, int maxLen) {
    vector<string> out{""};
    for (size_t i = 0; i < out.size(); i++)
        if ((int)out[i].size() < maxLen)
            for (int c = 0; c < k; c++) out.push_back(out[i] + char('a' + c));
    return out;
}

int main() {
    checkOnline("");
    checkOnline("z");
    checkOnline("abacabazzz");
    for (const string &s : words(2, 9)) check(PalindromicTree(s), s);
    for (const string &s : words(3, 6)) check(PalindromicTree(s), s);
    for (int it = 0; it < 300; it++) {
        int n = (int)test::rnd(0, 40), k = (int)test::rnd(1, 4);
        string s(n, 'a');
        for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
        if (k == 4)
            for (auto &c : s) c = c == 'd' ? 'z' : c;
        checkOnline(s);
    }
    int n = 100000;  // one letter only: the i-th node is i + 1 copies of it
    PalindromicTree p(string(n, 'a'));
    vector<int> occ = p.occurrences();
    CHECK_EQ((int)p.t.size(), n + 2);
    for (int i = 0; i < n; i++) {
        CHECK_EQ(p.t[i + 2].len, i + 1);
        CHECK_EQ(occ[i + 2], n - i);
    }
}
