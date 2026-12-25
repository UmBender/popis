// SPDX-License-Identifier: MIT
int main() {
    string s = "abaa";
    PalindromicTree p;
    for (int i = 0; i < (int)s.size(); i++) {
        int len = p.t[p.add(s[i])].len;
        cout << "maior sufixo de " << s.substr(0, i + 1) << ": " << s.substr(i + 1 - len, len)
             << '\n';
    }
    cout << "palíndromos distintos: " << p.t.size() - 2 << '\n';
    vector<int> occ = p.occurrences();
    long long total = accumulate(occ.begin() + 2, occ.end(), 0LL);
    cout << "substrings palíndromas: " << total << '\n';
}
