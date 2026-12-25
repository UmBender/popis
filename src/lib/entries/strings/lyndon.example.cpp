// SPDX-License-Identifier: MIT
int main() {
    string s = "banana";
    vector<int> f = lyndonFactorization(s);
    cout << "fatores:";
    for (size_t i = 0; i + 1 < f.size(); i++) cout << ' ' << s.substr(f[i], f[i + 1] - f[i]);
    cout << '\n';
    cout << "menor sufixo: " << s.substr(f[f.size() - 2]) << '\n';
}
