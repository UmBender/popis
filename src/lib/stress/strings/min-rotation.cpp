#include "test.h"
#include "strings/min-rotation.cpp"

// naive side: write down every rotation and keep the first of the smallest
int bruteRotation(const string &s) {
    int best = 0;
    for (int i = 1; i < (int)s.size(); i++)
        if (s.substr(i) + s.substr(0, i) < s.substr(best) + s.substr(0, best)) best = i;
    return best;
}

void check(const string &s) { CHECK_EQ(minRotation(s), bruteRotation(s)); }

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
    check("abab");
    for (const string &s : words(2, 12)) check(s);
    for (const string &s : words(3, 8)) check(s);
    // periodic strings, whole or with one letter changed
    for (int it = 0; it < 500; it++) {
        int p = (int)test::rnd(1, 6), reps = (int)test::rnd(1, 10);
        string block(p, 'a'), s;
        for (auto &c : block) c = char('a' + test::rnd(0, 2));
        while (reps--) s += block;
        check(s);
        s[test::rnd(0, (int)s.size() - 1)] = char('a' + test::rnd(0, 2));
        check(s);
    }
    // long inputs with a known answer: comparing rotations one by one times out on them
    int half = 100000;
    CHECK_EQ(minRotation(string(2 * half, 'a')), 0);
    string ba;
    for (int i = 0; i < half; i++) ba += "ba";
    CHECK_EQ(minRotation(ba), 1);
    CHECK_EQ(minRotation(string(2 * half, 'b') + "a"), 2 * half);
}
