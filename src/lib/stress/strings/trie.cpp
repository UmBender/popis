#include "test.h"
#include "strings/trie.cpp"

int main() {
    Trie<> t;
    CHECK_EQ(t.count(""), 0);
    CHECK_EQ(t.countPrefix(""), 0);
    CHECK_EQ(t.erase("a"), false);
    t.insert("casa"), t.insert("casa"), t.insert("caso"), t.insert("");
    CHECK_EQ(t.count("casa"), 2);
    CHECK_EQ(t.count("cas"), 0);
    CHECK_EQ(t.count(""), 1);
    CHECK_EQ(t.countPrefix("cas"), 3);
    CHECK_EQ(t.countPrefix(""), 4);
    CHECK_EQ(t.countPrefix("casas"), 0);
    CHECK_EQ(t.erase("cas"), false);
    CHECK_EQ(t.erase("casa"), true);
    CHECK_EQ(t.count("casa"), 1);
    CHECK_EQ(t.countPrefix("cas"), 2);

    Trie<2, '0'> bits;
    bits.insert("0110");
    CHECK_EQ(bits.countPrefix("01"), 1);

    for (int it = 0; it < 500; it++) {
        Trie<3, 'a'> trie;
        multiset<string> words;
        for (int q = 0; q < 100; q++) {
            string s((int)test::rnd(0, 4), 'a');
            for (auto &c : s) c = char('a' + test::rnd(0, 2));
            long long op = test::rnd(0, 2);
            if (op == 0) {
                trie.insert(s), words.insert(s);
            } else if (op == 1) {
                auto at = words.find(s);
                CHECK_EQ(trie.erase(s), at != words.end());
                if (at != words.end()) words.erase(at);
            }
            CHECK_EQ(trie.count(s), (int)words.count(s));
            int prefixed = 0;
            for (const auto &w : words) prefixed += w.starts_with(s);
            CHECK_EQ(trie.countPrefix(s), prefixed);
        }
    }
}
