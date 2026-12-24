// SPDX-License-Identifier: MIT
int main() {
    string s = "cabbaxyx";
    Manacher m(s);
    auto [l, r] = m.longest();
    cout << "maior palíndromo: " << s.substr(l, r - l) << " em [" << l << ", " << r << ")\n";
    cout << "[5, 8) é palíndromo? " << (m.isPalindrome(5, 8) ? "sim" : "não") << '\n';
    long long total = 0;
    for (int i = 0; i < (int)s.size(); i++) total += m.odd[i] + m.even[i];
    cout << "substrings palíndromas: " << total << '\n';
}
