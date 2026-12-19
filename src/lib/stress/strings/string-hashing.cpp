#include "test.h"
#include "strings/string-hashing.cpp"

int bruteLcp(const string &a, int i, const string &b, int j) {
    int k = 0;
    while (i + k < (int)a.size() && j + k < (int)b.size() && a[i + k] == b[j + k]) k++;
    return k;
}

string rndStr(int n, int k) {
    string s(n, 'a');
    for (auto &c : s) c = char('a' + test::rnd(0, k - 1));
    return s;
}

int main() {
    StringHash empty{string("")};
    CHECK_EQ(empty.size(), 0);
    CHECK_EQ(empty.get(0, 0), 0ULL);
    CHECK_EQ(lcpLength(empty, 0, empty, 0), 0);

    // a zero byte and a high byte are characters like any other
    StringHash zero{string("\0", 1)}, zeros{string("\0\0", 2)}, high{string("\xff")};
    CHECK(zero.get(0, 1) != 0ULL);
    CHECK(zero.get(0, 1) != zeros.get(0, 2));
    CHECK(high.get(0, 1) != zero.get(0, 1));

    // two instances share the base, so their hashes compare
    StringHash x{string("abracadabra")}, y{string("cadabra")};
    CHECK_EQ(x.size(), 11);
    CHECK_EQ(x.get(4, 11), y.get(0, 7));
    CHECK_EQ(x.get(0, 4), x.get(7, 11));
    CHECK(x.get(0, 4) != x.get(1, 5));
    CHECK_EQ(lcpLength(x, 0, x, 7), 4);
    CHECK_EQ(lcpLength(x, 4, y, 0), 7);
    CHECK_EQ(lcpLength(x, 11, y, 0), 0);

    for (int it = 0; it < 2000; it++) {
        int k = (int)test::rnd(1, 3);
        string s = rndStr((int)test::rnd(0, 30), k), t = rndStr((int)test::rnd(0, 30), k);
        StringHash hs(s), ht(t);
        int n = (int)s.size(), m = (int)t.size();
        for (int q = 0; q < 20; q++) {
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            int a = (int)test::rnd(0, m), b = (int)test::rnd(a, m);
            CHECK_EQ(hs.get(l, r) == ht.get(a, b), s.substr(l, r - l) == t.substr(a, b - a));
            CHECK_EQ(lcpLength(hs, l, ht, a), bruteLcp(s, l, t, a));
        }
    }
    // long strings, so the products go far beyond the modulus
    string s(100000, 'z');
    StringHash hs(s);
    CHECK_EQ(hs.get(0, 50000), hs.get(50000, 100000));
    CHECK_EQ(lcpLength(hs, 0, hs, 1), 99999);
}
