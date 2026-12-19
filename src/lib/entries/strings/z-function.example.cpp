// SPDX-License-Identifier: MIT
int main() {
    string s = "aabxaab";
    cout << "z:";
    for (int x : zFunction(s)) cout << ' ' << x;
    cout << '\n';
    for (int i : zMatches(s, string("aab"))) cout << "ocorre em " << i << '\n';
}
