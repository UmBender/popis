// SPDX-License-Identifier: MIT
// FNV-1a (32 bits) of a source without comments and whitespace.
string fileHash(const string &source) {
    uint32_t h = 2166136261u;
    char quote = 0;  // the delimiter of the literal we are inside, if any
    size_t n = source.size();
    auto feed = [&](unsigned char c) {
        if (!isspace(c)) h = (h ^ c) * 16777619u;
    };
    for (size_t i = 0; i < n; i++) {
        char c = source[i], next = i + 1 < n ? source[i + 1] : 0;
        if (quote) {
            feed(c);
            if (c == '\\' && i + 1 < n) feed(source[++i]);
            else if (c == quote) quote = 0;
        } else if (c == '/' && next == '/') {
            while (i + 1 < n && source[i + 1] != '\n') i++;
        } else if (c == '/' && next == '*') {
            size_t end = source.find("*/", i + 2);
            i = end == string::npos ? n - 1 : end + 1;
        } else {
            feed(c);
            bool digitSeparator = c == '\'' && i > 0 && isalnum((unsigned char)source[i - 1]);
            if (c == '"' || (c == '\'' && !digitSeparator)) quote = c;
        }
    }
    char hex[9];
    snprintf(hex, sizeof hex, "%08x", h);
    return hex;
}
