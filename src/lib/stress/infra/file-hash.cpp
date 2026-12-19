#include "test.h"
#include "infra/file-hash.cpp"

// reference: FNV-1a of a source that already has no comments and no whitespace
string naive(const string &s) {
    uint32_t h = 2166136261u;
    for (unsigned char c : s) h ^= c, h *= 16777619u;
    char buf[9];
    snprintf(buf, sizeof buf, "%08x", h);
    return buf;
}

int main() {
    CHECK_EQ(fileHash(""), string("811c9dc5"));
    CHECK_EQ(fileHash("a"), string("e40c292c"));
    CHECK_EQ(fileHash(" a /* b */ // c\n"), string("e40c292c"));
    const vector<string> tokens = {
        "int", "x1", "1'000'000", "+", "-", "*", "/", "=", ";", "{", "}", "\"a b\"",
        "\"a//b\"", "\"/*c\"", "\"q\\\"//\"", "'\"'", "'/'", "'\\''", "\"\\\\\""};
    // every separator starts with whitespace, so a "/" token never opens a comment
    const vector<string> gaps = {" ",        "\n",      "\t",          " \r\n",
                                 " // \"x\" /* y\n", " /* a // b\nc */", " /**/ ", " /* ' */"};
    for (int it = 0; it < 3000; it++) {
        string source, plain;
        for (int i = (int)test::rnd(0, 30); i > 0; i--) {
            const string &tok = tokens[test::rnd(0, (int)tokens.size() - 1)];
            source += tok + gaps[test::rnd(0, (int)gaps.size() - 1)];
            for (char c : tok)
                if (!isspace((unsigned char)c)) plain += c;
        }
        CHECK_EQ(fileHash(source), naive(plain));
    }
}
