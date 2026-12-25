// SPDX-License-Identifier: MIT
template <class T> struct OfflineFenwick2D {
    vector<long long> xs;
    vector<vector<long long>> ys;  // per Fenwick node of x, the sorted y values it covers
    vector<vector<T>> t;
    OfflineFenwick2D(const vector<pair<long long, long long>> &pts) {
        for (auto [x, y] : pts) xs.push_back(x);
        sort(xs.begin(), xs.end());
        xs.erase(unique(xs.begin(), xs.end()), xs.end());
        ys.resize(xs.size() + 1), t.resize(xs.size() + 1);
        for (auto [x, y] : pts)
            for (size_t i = below(xs, x) + 1; i <= xs.size(); i += i & -i) ys[i].push_back(y);
        for (size_t i = 1; i <= xs.size(); i++) {
            sort(ys[i].begin(), ys[i].end());
            ys[i].erase(unique(ys[i].begin(), ys[i].end()), ys[i].end());
            t[i].assign(ys[i].size() + 1, T());
        }
    }
    static size_t below(const vector<long long> &v, long long key) { return lower_bound(v.begin(), v.end(), key) - v.begin(); }
    // (x, y) must be one of the registered points
    void add(long long x, long long y, T v) {
        for (size_t i = below(xs, x) + 1; i <= xs.size(); i += i & -i)
            for (size_t j = below(ys[i], y) + 1; j <= ys[i].size(); j += j & -j) t[i][j] += v;
    }
    // sum of the points with coordinates below x and y
    T sum(long long x, long long y) const {
        T s = T();
        for (size_t i = below(xs, x); i > 0; i &= i - 1)
            for (size_t j = below(ys[i], y); j > 0; j &= j - 1) s += t[i][j];
        return s;
    }
    // sum over [x1, x2) x [y1, y2)
    T sum(long long x1, long long y1, long long x2, long long y2) const {
        return sum(x2, y2) - sum(x1, y2) - sum(x2, y1) + sum(x1, y1);
    }
};
