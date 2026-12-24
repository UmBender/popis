#include "test.h"
#include "strings/suffix-automaton.cpp"
#include "strings/longest-common-substring.cpp"

using Answer = array<int, 3>;  // length, start in a, start in b

// naive side: O(|a| |b|) table of the common suffix of every pair of prefixes. Scanning b
// outside and keeping only strict improvements picks the match that ends first in b and,
// for it, its first occurrence in a
Answer bruteCommon(const string &a, const string &b) {
    int n = (int)a.size();
    Answer best{0, 0, 0};
    vector<int> dp(n + 1);
    for (int j = 1; j <= (int)b.size(); j++) {
        for (int i = n; i > 0; i--) dp[i] = a[i - 1] == b[j - 1] ? dp[i - 1] + 1 : 0;
        for (int i = 1; i <= n; i++)
            if (dp[i] > best[0]) best = {dp[i], i - dp[i], j - dp[i]};
    }
    return best;
}

Answer answer(const string &a, const string &b) {
    CommonSubstring r = longestCommonSubstring(a, b);
    return {r.len, r.startA, r.startB};
}

void check(const string &a, const string &b) { CHECK_EQ(answer(a, b), bruteCommon(a, b)); }

// every word over the first k letters with at most maxLen of them
vector<string> words(int k, int maxLen) {
    vector<string> out{""};
    for (size_t i = 0; i < out.size(); i++)
        if ((int)out[i].size() < maxLen)
            for (int c = 0; c < k; c++) out.push_back(out[i] + char('a' + c));
    return out;
}

string randomWord(int k) {
    string s((int)test::rnd(0, 60), 'a');
    for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
    return s;
}

int main() {
    check("", "");
    check("", "abc");
    check("abc", "");
    check("banana", "banana");  // equal strings
    check("aaaa", "bbbb");      // no common letter
    check("abcab", "xxcabyabc");
    vector<string> two = words(2, 5), three = words(3, 4);
    for (const string &a : two)
        for (const string &b : two) check(a, b);
    for (const string &a : three)
        for (const string &b : three) check(a, b);
    for (int it = 0; it < 2000; it++) {
        int k = (int)test::rnd(1, 4);
        string a = randomWord(k), b = randomWord(k);
        check(a, b);
        check(a, a);
    }
    // long inputs with a known answer: the quadratic table does not fit them
    int half = 100000;
    CHECK_EQ(answer(string(2 * half, 'a'), string(2 * half, 'a')), (Answer{2 * half, 0, 0}));
    string ab;
    for (int i = 0; i < half; i++) ab += "ab";
    CHECK_EQ(answer(ab, "ba"), (Answer{2, 1, 0}));
    CHECK_EQ(answer(ab + "c", "ca"), (Answer{1, 2 * half, 0}));
}
