// SPDX-License-Identifier: MIT
int main() {
    Comb<ModInt<1000000007>> cb;
    cout << cb.C(5, 2) << ' ' << cb.P(5, 2) << ' ' << cb.C(3, 4) << '\n';
    cout << cb.C(60, 30) << '\n';
}
