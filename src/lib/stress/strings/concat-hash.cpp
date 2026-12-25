#include "test.h"
#include "structures/segtree.cpp"
#include "strings/concat-hash.cpp"

ConcatHash join(ConcatHash a, ConcatHash b) { return a + b; }
ConcatHash none() { return ConcatHash(); }

// one letter at a time, left to right
ConcatHash byLetters(const string &s) {
    ConcatHash out;
    for (char c : s) out = out + ConcatHash(c);
    return out;
}

// the same string, concatenated in a random order
ConcatHash bySplits(const string &s) {
    if (s.empty()) return ConcatHash();
    if (s.size() == 1) return ConcatHash(s[0]);
    size_t m = test::rnd(0, (int)s.size());
    if (m == 0 || m == s.size()) m = 1;
    return bySplits(s.substr(0, m)) + bySplits(s.substr(m));
}

// naive side: the real strings. Bytes 0 and 1 are letters too
string randomWord(int maxLen) {
    const string alphabet{'\0', '\x01', 'a', 'b', '\xff'};
    int k = (int)test::rnd(1, 5);
    string s((int)test::rnd(0, maxLen), 'a');
    for (auto &c : s) c = alphabet[test::rnd(0, k - 1)];
    return s;
}

int main() {
    CHECK(ConcatHash() == ConcatHash());
    CHECK_EQ((long long)ConcatHash().len, 0LL);
    CHECK(!(ConcatHash('\0') == ConcatHash()));
    CHECK(!(ConcatHash('a') == ConcatHash('b')));
    CHECK(!(ConcatHash('a') + ConcatHash('b') == ConcatHash('b') + ConcatHash('a')));
    CHECK(!(byLetters(string(2, '\0')) == byLetters(string(3, '\0'))));

    for (int it = 0; it < 3000; it++) {
        string a = randomWord(12), b = test::rnd(0, 3) ? randomWord(12) : a;
        ConcatHash ha = byLetters(a), hb = bySplits(b);
        CHECK_EQ((long long)ha.len, (long long)a.size());
        CHECK_EQ(ha == hb, a == b);
        CHECK(ha + none() == ha);
        CHECK(none() + ha == ha);
        CHECK(ha + hb == byLetters(a + b));
        CHECK_EQ(ha + hb == hb + ha, a + b == b + a);
    }

    // a string that is edited, under a segment tree
    for (int it = 0; it < 200; it++) {
        int n = (int)test::rnd(1, 40), k = (int)test::rnd(1, 3);
        string s(n, 'a');
        for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
        vector<ConcatHash> leaves;
        for (char c : s) leaves.emplace_back(c);
        Segtree<ConcatHash, join, none> seg(leaves);
        for (int q = 0; q < 200; q++) {
            if (test::rnd(0, 2) == 0) {
                int i = (int)test::rnd(0, n - 1);
                s[i] = char('a' + test::rnd(0, k - 1));
                seg.set(i, ConcatHash(s[i]));
            }
            int len = (int)test::rnd(0, n);
            int i = (int)test::rnd(0, n - len), j = (int)test::rnd(0, n - len);
            CHECK(seg.query(i, i + len) == byLetters(s.substr(i, len)));
            CHECK_EQ(seg.query(i, i + len) == seg.query(j, j + len), s.substr(i, len) == s.substr(j, len));
        }
    }

    // lengths beyond 32 bits, reached by doubling: the order of the pieces does not matter
    vector<ConcatHash> power{ConcatHash('a')};  // power[i] is 'a' repeated 2^i times
    for (int i = 0; i < 40; i++) power.push_back(power[i] + power[i]);
    ConcatHash up, down;
    for (int i = 0; i < 40; i++) up = up + power[i];
    for (int i = 39; i >= 0; i--) down = down + power[i];
    CHECK_EQ((long long)power[40].len, 1LL << 40);
    CHECK_EQ((long long)up.len, (1LL << 40) - 1);
    CHECK(up == down);
    CHECK(up + ConcatHash('a') == power[40]);
    CHECK(ConcatHash('a') + down == power[40]);
    CHECK(!(up + ConcatHash('b') == power[40]));
}
