// SPDX-License-Identifier: MIT
int main() {
    string text = "abacabacaba", pat = "abacaba";
    for (int i : kmpMatches(text, pat)) cout << "ocorre em " << i << '\n';
    int n = (int)text.size();
    cout << "menor período: " << n - prefixFunction(text)[n - 1] << '\n';
}
