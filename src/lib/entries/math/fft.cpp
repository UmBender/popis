// SPDX-License-Identifier: MIT
// Title: FFT
// Description: Iterative complex FFT and convolution of real vectors.
// Usage:
//   fft(a, false);  fft(a, true);   // direct and inverse (divides by n), in place; a.size() a power of 2
//   fftConv(a, b)                   // a.size() + b.size() - 1 values, empty if either is empty
//   llround(c[i])                   // integer inputs: exact while the results stay below about 1e14
// Complexity: O(n log n) time, O(n) memory.
void fft(vector<complex<double>> &a, bool invert) {
    int n = (int)a.size();
    for (int i = 1, j = 0; i < n; i++) {  // bit reversal permutation
        int bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j |= bit;
        if (i < j) swap(a[i], a[j]);
    }
    for (int len = 2; len <= n; len <<= 1) {
        double ang = 2 * acos(-1.0) / len * (invert ? -1 : 1);
        vector<complex<double>> root(len / 2);
        for (int j = 0; j < len / 2; j++) root[j] = polar(1.0, ang * j);  // no accumulated error
        for (int i = 0; i < n; i += len)
            for (int j = 0; j < len / 2; j++) {
                complex<double> u = a[i + j], v = a[i + j + len / 2] * root[j];
                a[i + j] = u + v;
                a[i + j + len / 2] = u - v;
            }
    }
    if (invert)
        for (auto &x : a) x /= n;
}

vector<double> fftConv(const vector<double> &a, const vector<double> &b) {
    if (a.empty() || b.empty()) return {};
    size_t size = a.size() + b.size() - 1, n = 1;
    while (n < size) n <<= 1;
    vector<complex<double>> x(a.begin(), a.end()), y(b.begin(), b.end());
    x.resize(n), y.resize(n);
    fft(x, false), fft(y, false);
    for (size_t i = 0; i < n; i++) x[i] *= y[i];
    fft(x, true);
    vector<double> c(size);
    for (size_t i = 0; i < size; i++) c[i] = x[i].real();
    return c;
}
