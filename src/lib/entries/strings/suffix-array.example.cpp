// SPDX-License-Identifier: MIT
int main() {
    string s = "banana";
    int n = (int)s.size();
    vector<int> sa = suffixArray(s);
    vector<int> lcp = lcpArray(s, sa);
    for (int i = 0; i < n; i++) cout << sa[i] << ' ' << s.substr(sa[i]) << ' ' << lcp[i] << '\n';
    long long distinct = (long long)n * (n + 1) / 2;
    for (int x : lcp) distinct -= x;
    cout << "substrings distintas: " << distinct << '\n';
}
