// SPDX-License-Identifier: MIT
template <class T> struct PrefixSum2D {
    vector<vector<T>> p;  // p[x][y] = sum of a over [0, x) x [0, y)
    PrefixSum2D(const vector<vector<T>> &a) : p(a.size() + 1, vector<T>(a.empty() ? 1 : a[0].size() + 1)) {
        for (size_t x = 0; x < a.size(); x++)
            for (size_t y = 0; y < a[x].size(); y++) p[x + 1][y + 1] = p[x][y + 1] + p[x + 1][y] - p[x][y] + a[x][y];
    }
    // sum over [x1, x2) x [y1, y2)
    T sum(int x1, int y1, int x2, int y2) const { return p[x2][y2] - p[x1][y2] - p[x2][y1] + p[x1][y1]; }
};
