// SPDX-License-Identifier: MIT
// Integers and words read straight from a buffer of a FILE (stdin by default).
struct FastInput {
    FILE *in;
    char buf[1 << 16];
    size_t pos = 0, len = 0;
    bool ended = false;

    FastInput(FILE *in = stdin) : in(in) {}

    int peek() {  // next byte without consuming it, or EOF
        if (pos == len) {
            if (ended) return EOF;
            len = fread(buf, 1, sizeof buf, in), pos = 0;
            if (len == 0) {
                ended = true;
                return EOF;
            }
        }
        return (unsigned char)buf[pos];
    }

    bool done() {  // skips whitespace; true when nothing is left
        while (peek() != EOF && isspace(peek())) pos++;
        return peek() == EOF;
    }

    long long readInt() {
        if (done()) return 0;
        bool negative = peek() == '-';
        if (negative) pos++;
        unsigned long long x = 0;  // unsigned, so that LLONG_MIN fits
        while (isdigit(peek())) x = x * 10 + (buf[pos++] - '0');
        return (long long)(negative ? 0 - x : x);
    }

    string readWord() {
        string word;
        if (done()) return word;
        while (peek() != EOF && !isspace(peek())) word += buf[pos++];
        return word;
    }
};
