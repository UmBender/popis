#include "test.h"
#include "infra/fast-input.cpp"

// a temporary file holding `text`, rewound
FILE *fileOf(const string &text) {
    FILE *f = tmpfile();
    CHECK(f != nullptr);
    CHECK_EQ(fwrite(text.data(), 1, text.size(), f), text.size());
    rewind(f);
    return f;
}

// reads `text` with FastInput and with cin; `numbers` tells which tokens are integers
void compare(const string &text, const vector<bool> &numbers) {
    FILE *f = fileOf(text);
    FastInput in(f);
    stringbuf source(text);
    cin.clear();
    streambuf *old = cin.rdbuf(&source);
    for (bool number : numbers) {
        CHECK(!in.done());
        if (number) {
            long long want;
            CHECK(bool(cin >> want));
            CHECK_EQ(in.readInt(), want);
        } else {
            string want;
            CHECK(bool(cin >> want));
            CHECK_EQ(in.readWord(), want);
        }
    }
    CHECK(in.done());
    CHECK_EQ(in.readWord(), string());
    CHECK_EQ(in.readInt(), 0LL);
    cin.rdbuf(old);
    fclose(f);
}

int main() {
    compare("", {});
    compare("  \n\t \r\n", {});
    compare("7", {true});
    compare("x", {false});
    compare("-9223372036854775808 9223372036854775807", {true, true});
    const vector<long long> edges = {LLONG_MIN, LLONG_MAX, -1, 0, 1, INT_MIN, INT_MAX};
    const vector<string> gaps = {" ", "   ", "\n", "\r\n", "\t", "\n\n  "};
    const string letters = "abcXYZ019-+#.";
    for (int it = 0; it < 400; it++) {
        // the last cases are longer than the buffer, so tokens straddle two reads
        int count = it < 396 ? (int)test::rnd(0, 30) : 20000;
        string text = test::rnd(0, 1) ? gaps[test::rnd(0, 5)] : "";
        vector<bool> numbers;
        for (int i = 0; i < count; i++) {
            bool number = test::rnd(0, 1);
            if (i > 0) text += gaps[test::rnd(0, 5)];
            if (number) {
                long long x = test::rnd(0, 3) == 0 ? edges[test::rnd(0, 6)]
                                                   : test::rnd(-1000000, 1000000);
                text += to_string(x);
            } else {
                for (int k = (int)test::rnd(1, 8); k > 0; k--)
                    text += letters[test::rnd(0, (int)letters.size() - 1)];
            }
            numbers.push_back(number);
        }
        if (test::rnd(0, 1)) text += gaps[test::rnd(0, 5)];
        compare(text, numbers);
    }
}
