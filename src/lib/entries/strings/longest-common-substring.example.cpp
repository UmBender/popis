// SPDX-License-Identifier: MIT
void show(const string &a, const string &b) {
    CommonSubstring r = longestCommonSubstring(a, b);
    cout << r.len << " letras, em " << r.startA << " e " << r.startB << ": \""
         << a.substr(r.startA, r.len) << "\"\n";
}

int main() {
    show("banana", "panama");
    show("abc", "xyz");
}
