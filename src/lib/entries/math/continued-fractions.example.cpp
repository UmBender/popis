// SPDX-License-Identifier: MIT
int main() {
    long double pi = acosl(-1);
    for (long long n : {10, 100, 1000}) {
        auto [p, q] = bestApproximation(pi, n);
        cout << p << '/' << q << ' ';
    }
    auto [p, q] = bestApproximation(0.375L, 1000);
    cout << '\n' << p << '/' << q << '\n';
}
