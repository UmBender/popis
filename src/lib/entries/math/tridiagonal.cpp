// SPDX-License-Identifier: MIT
// Title: Tridiagonal system
// Description: Solves A x = b for a tridiagonal A over a field, without row swaps.
// Usage:
//   auto x = tridiagonal(diag, sup, sub, b);  // diag, b: n values
//   // sup[i] = A[i][i+1], sub[i] = A[i+1][i]: n - 1 values each
//   // every pivot must be non zero (true if A is diagonally dominant)
// Complexity: O(n) time, O(n) memory.
// Verify: https://en.wikipedia.org/wiki/Tridiagonal_matrix_algorithm
template <class T>
vector<T> tridiagonal(vector<T> diag, const vector<T> &sup, const vector<T> &sub, vector<T> b) {
    int n = (int)diag.size();
    for (int i = 1; i < n; i++) {  // remove the lower diagonal
        T f = sub[i - 1] / diag[i - 1];
        diag[i] = diag[i] - f * sup[i - 1];
        b[i] = b[i] - f * b[i - 1];
    }
    for (int i = n - 1; i >= 0; i--) {  // back substitution
        if (i + 1 < n) b[i] = b[i] - sup[i] * b[i + 1];
        b[i] = b[i] / diag[i];
    }
    return b;
}
