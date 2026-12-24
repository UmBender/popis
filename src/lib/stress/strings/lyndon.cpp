#include "test.h"
#include "strings/lyndon.cpp"

// naive side: the definition, a non-empty word smaller than all of its proper suffixes
bool isLyndon(const string &w) {
    for (int i = 1; i < (int)w.size(); i++)
        if (!(w < w.substr(i))) return false;
    return !w.empty();
}

// only one factorization has Lyndon factors in non-increasing order, so these checks pin it
void check(const string &s) {
    vector<int> f = lyndonFactorization(s);
    CHECK(!f.empty());
    CHECK_EQ(f.front(), 0);
    CHECK_EQ(f.back(), (int)s.size());
    string previous;
    for (int i = 0; i + 1 < (int)f.size(); i++) {
        CHECK(f[i] < f[i + 1]);
        string w = s.substr(f[i], f[i + 1] - f[i]);
        CHECK(isLyndon(w));
        if (i) CHECK(previous >= w);
        previous = w;
    }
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
    CHECK_EQ(lyndonFactorization(""), vector<int>{0});
    for (const string &s : words(2, 12)) check(s);
    for (const string &s : words(3, 8)) check(s);
    for (int it = 0; it < 500; it++) {
        int n = (int)test::rnd(0, 60), k = (int)test::rnd(1, 4);
        string s(n, 'a');
        for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
        check(s);
    }
    // long inputs with a known answer: one factor per letter, or a single factor
    int n = 200000;
    vector<int> each(n + 1);
    iota(each.begin(), each.end(), 0);
    CHECK_EQ(lyndonFactorization(string(n, 'a')), each);
    CHECK_EQ(lyndonFactorization(string(n, 'a') + "b"), (vector<int>{0, n + 1}));
}
