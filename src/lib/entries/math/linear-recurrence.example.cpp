// SPDX-License-Identifier: MIT
int main() {
    using Mint = ModInt<1000000007>;
    vector<Mint> s = {0, 1}, c = {1, 1};  // Fibonacci
    cout << linearRecurrence(s, c, 10) << ' ';
    cout << linearRecurrence(s, c, 1000000000000000000LL) << '\n';
}
