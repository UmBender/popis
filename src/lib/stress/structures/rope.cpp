#include "test.h"
#include "structures/rope.cpp"

template <class S> S make(int n) {
    S s;
    for (int i = 0; i < n; i++) s.push_back('a' + (int)test::rnd(0, 25));
    return s;
}

void same(const Rope<char> &r, const string &s) {
    CHECK_EQ(r.size(), s.size());
    for (size_t i = 0; i < s.size(); i++) CHECK_EQ((char)r.at(i), s[i]);
}

// against string, keeping old copies and rereading them after later edits
void run(int ops, int len) {
    Rope<char> r;
    string s;
    vector<pair<Rope<char>, string>> old;
    for (int op = 0; op < ops; op++) {
        int type = (int)test::rnd(0, 6), n = (int)s.size();
        int pos = (int)test::rnd(0, n), count = (int)test::rnd(0, n - pos);
        if (type == 0) {
            string t = make<string>((int)test::rnd(1, len));
            Rope<char> other;
            for (char c : t) other.push_back(c);
            r.insert(pos, other), s.insert(pos, t);
        } else if (type == 1) {
            char c = 'a' + (int)test::rnd(0, 25);
            r.insert(pos, c), s.insert(s.begin() + pos, c);
        } else if (type == 2) {
            r.erase(pos, count), s.erase(pos, count);
        } else if (type == 3) {
            same(r.substr(pos, count), s.substr(pos, count));
        } else if (type == 4 && n < 2000) {  // move or duplicate a slice to the end
            r = r + r.substr(pos, count), s = s + s.substr(pos, count);
        } else if (type == 5) {
            old.push_back({r, s});
        } else if (!old.empty()) {
            auto &[oldRope, oldString] = old[test::rnd(0, (int)old.size() - 1)];
            same(oldRope, oldString);
        }
        same(r, s);
    }
    for (auto &[oldRope, oldString] : old) same(oldRope, oldString);
}

int main() {
    for (int it = 0; it < 200; it++) run(60, 8);
    for (int it = 0; it < 20; it++) run(150, 100);
}
