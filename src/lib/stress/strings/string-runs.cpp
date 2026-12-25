#include "test.h"
#include "strings/suffix-array.cpp"
#include "strings/string-runs.cpp"

using Triple = array<int, 3>;  // period, l, r

// naive side, straight from the definition: the smallest period of every substring, kept when
// it repeats twice and neither neighbour continues it
vector<Triple> bruteRuns(const string &s) {
    int n = (int)s.size();
    vector<Triple> out;
    for (int l = 0; l < n; l++)
        for (int r = l + 2; r <= n; r++) {
            int p = 1;
            for (;; p++) {
                int i = l;
                while (i + p < r && s[i] == s[i + p]) i++;
                if (i + p >= r) break;
            }
            if (r - l < 2 * p) continue;
            if (l > 0 && s[l - 1] == s[l - 1 + p]) continue;
            if (r < n && s[r] == s[r - p]) continue;
            out.push_back({p, l, r});
        }
    return out;
}

vector<Triple> answer(const string &s) {
    vector<Triple> out;
    for (const Run &run : stringRuns(s)) out.push_back({run.p, run.l, run.r});
    return out;
}

// the brute force lists by (l, r), the order the template promises
void check(const string &s) {
    vector<Triple> got = answer(s);
    CHECK_EQ(got, bruteRuns(s));
    CHECK(got.size() <= s.size());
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
    check("aaaa");  // a single run
    check("mississippi");
    for (const string &s : words(2, 12)) check(s);
    for (const string &s : words(3, 8)) check(s);
    // any byte is a letter, the ones above 127 included
    const string bytes{'\0', '\x01', '\x7f', '\x80', '\xff'};
    for (int it = 0; it < 1000; it++) {
        string s((int)test::rnd(0, 60), 'a');
        int k = (int)test::rnd(1, 5);
        for (auto &c : s) c = bytes[test::rnd(0, k - 1)];
        check(s);
    }
    // many nested repetitions: Fibonacci words and a repeated random block
    string a = "a", b = "ab";
    while (b.size() < 150) {
        string next = b + a;
        a = b, b = next;
        check(b);
    }
    for (int it = 0; it < 300; it++) {
        string block((int)test::rnd(1, 7), 'a'), s;
        for (auto &c : block) c = char('a' + test::rnd(0, 1));
        while (s.size() < 60) s += block;
        s[test::rnd(0, (int)s.size() - 1)] = 'b';
        check(s);
    }
    // long inputs with a known answer
    int n = 100000;
    CHECK_EQ(answer(string(n, 'a')), (vector<Triple>{{1, 0, n}}));
    string ab;
    for (int i = 0; i < n / 2; i++) ab += "ab";
    CHECK_EQ(answer(ab), (vector<Triple>{{2, 0, n}}));
}
