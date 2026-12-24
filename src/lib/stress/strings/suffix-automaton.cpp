#include "test.h"
#include "strings/suffix-automaton.cpp"

// naive side: try every start position
int bruteOccurrences(const string &s, const string &t) {
    int count = 0;
    for (size_t i = 0; i + t.size() <= s.size(); i++) count += s.compare(i, t.size(), t) == 0;
    return count;
}

// every word over the first k letters with at most maxLen of them
vector<string> words(int k, int maxLen) {
    vector<string> out{""};
    for (size_t i = 0; i < out.size(); i++)
        if ((int)out[i].size() < maxLen)
            for (int c = 0; c < k; c++) out.push_back(out[i] + char('a' + c));
    return out;
}

void query(const SuffixAutomaton &a, const string &s, const string &t) {
    int want = bruteOccurrences(s, t);
    CHECK_EQ(a.occurrences(t), want);
    CHECK_EQ(a.contains(t), want > 0);
}

void check(const string &s, const vector<string> &patterns) {
    SuffixAutomaton a(s);
    set<string> substrings;
    for (size_t l = 0; l < s.size(); l++)
        for (size_t len = 1; l + len <= s.size(); len++) substrings.insert(s.substr(l, len));
    CHECK_EQ(a.distinctSubstrings(), (long long)substrings.size());
    for (const string &t : substrings) query(a, s, t);
    for (const string &t : patterns) query(a, s, t);  // includes absent ones and ""
    query(a, s, s + "a");
    query(a, s, "a" + s);
}

int main() {
    vector<string> patterns = words(4, 4);  // 'd' never appears in the texts below
    check("", patterns);
    check("a", patterns);
    check("z", patterns);
    check("abcbc", patterns);
    for (const string &s : words(2, 10)) check(s, patterns);
    for (const string &s : words(3, 7)) check(s, patterns);
    for (int it = 0; it < 300; it++) {
        int n = (int)test::rnd(0, 60), k = (int)test::rnd(1, 3);
        string s(n, 'a');
        for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
        check(s, patterns);
    }
    {
        int n = 100000;
        string s(n, 'a');
        SuffixAutomaton a(s);
        CHECK_EQ(a.distinctSubstrings(), (long long)n);
        CHECK_EQ(a.occurrences("aaa"), n - 2);
        CHECK_EQ(a.occurrences(s), 1);
        CHECK_EQ(a.contains(s + "a"), false);
    }
    // 64-bit count, against sorted suffixes: n(n + 1) / 2 minus the adjacent common prefixes
    string s(100000, 'a');
    for (auto &c : s) c = char('a' + test::rnd(0, 25));
    int n = (int)s.size();
    vector<string_view> suffixes(n);
    for (int i = 0; i < n; i++) suffixes[i] = string_view(s).substr(i);
    sort(suffixes.begin(), suffixes.end());
    long long distinct = (long long)n * (n + 1) / 2;
    for (int i = 1; i < n; i++) {
        string_view x = suffixes[i - 1], y = suffixes[i];
        distinct -= mismatch(x.begin(), x.end(), y.begin(), y.end()).first - x.begin();
    }
    CHECK(distinct > INT_MAX);
    CHECK_EQ(SuffixAutomaton(s).distinctSubstrings(), distinct);
}
