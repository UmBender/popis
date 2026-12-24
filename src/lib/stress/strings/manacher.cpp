#include "test.h"
#include "strings/manacher.cpp"

// naive side: the definition, comparing the interval with its reverse
bool brutePalindrome(const string &s, int l, int r) {
    string t = s.substr(l, r - l);
    return t == string(t.rbegin(), t.rend());
}

void check(const string &s) {
    int n = (int)s.size();
    Manacher m(s);
    vector<int> odd(n), even(n);
    for (int i = 0; i < n; i++) {
        for (int k = 1; k <= i + 1 && i + k <= n; k++)
            if (brutePalindrome(s, i - k + 1, i + k)) odd[i] = k;
        for (int k = 1; k <= i && i + k <= n; k++)
            if (brutePalindrome(s, i - k, i + k)) even[i] = k;
    }
    CHECK_EQ(m.odd, odd);
    CHECK_EQ(m.even, even);
    pair<int, int> best(0, 0);
    for (int l = 0; l <= n; l++)
        for (int r = l; r <= n; r++) {
            bool pal = brutePalindrome(s, l, r);
            CHECK_EQ(m.isPalindrome(l, r), pal);
            if (pal && r - l > best.second - best.first) best = {l, r};
        }
    CHECK_EQ(m.longest(), best);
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
    check("");
    check("z");
    check("abaaba");
    for (const string &s : words(2, 12)) check(s);
    for (const string &s : words(3, 8)) check(s);
    for (int it = 0; it < 500; it++) {
        int n = (int)test::rnd(0, 60), k = (int)test::rnd(1, 4);
        string s(n, 'a');
        for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
        check(s);
    }
    int n = 200000;  // one letter only: without reusing the mirrored radius this times out
    Manacher m(string(n, 'a'));
    for (int i = 0; i < n; i++) {
        CHECK_EQ(m.odd[i], min(i + 1, n - i));
        CHECK_EQ(m.even[i], min(i, n - i));
    }
    CHECK_EQ(m.longest(), (pair<int, int>(0, n)));
}
