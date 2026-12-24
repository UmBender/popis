// SPDX-License-Identifier: MIT
int main() {
    // random walk on 0..4, steps of +-1: E[i] = 1 + (E[i-1] + E[i+1]) / 2, E[0] = E[4] = 0
    vector<double> diag(3, 1), off(2, -0.5), b(3, 1);
    for (double e : tridiagonal(diag, off, off, b)) cout << e << ' ';
    cout << '\n';
}
