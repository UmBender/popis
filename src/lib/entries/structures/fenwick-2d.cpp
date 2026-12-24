// SPDX-License-Identifier: MIT
// Title: Fenwick tree 2D
// Description: Point add and rectangle sum on an h x w grid.
// Usage:
//   Fenwick2D<long long> f(h, w);   // all zeros; T = long long by default
//   f.add(x, y, v);                 // 0 <= x < h, 0 <= y < w
//   f.sum(x, y)                     // sum of [0, x) x [0, y)
//   f.sum(x1, y1, x2, y2)           // sum of [x1, x2) x [y1, y2)
// Complexity: O(log h log w) per operation, O(h w) memory.
template <class T = long long> struct Fenwick2D {
    int h, w;
    vector<T> t;  // h x w, row by row
    Fenwick2D(int h_ = 0, int w_ = 0) : h(h_), w(w_), t((size_t)h_ * w_) {}
    void add(int x, int y, T v) {
        for (int i = x; i < h; i |= i + 1)
            for (int j = y; j < w; j |= j + 1) t[(size_t)i * w + j] += v;
    }
    T sum(int x, int y) const {
        T s{};
        for (int i = x; i > 0; i &= i - 1)
            for (int j = y; j > 0; j &= j - 1) s += t[(size_t)(i - 1) * w + j - 1];
        return s;
    }
    T sum(int x1, int y1, int x2, int y2) const {
        return sum(x2, y2) - sum(x1, y2) - sum(x2, y1) + sum(x1, y1);
    }
};
