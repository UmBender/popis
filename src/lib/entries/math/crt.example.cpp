// SPDX-License-Identifier: MIT
int main() {
    auto [r, m] = crt(vector<long long>{2, 3, 2}, vector<long long>{3, 5, 7});
    cout << r << " mod " << m << '\n';
    cout << crt(1, 4, 2, 6).second << '\n';  // -1: no solution
}
