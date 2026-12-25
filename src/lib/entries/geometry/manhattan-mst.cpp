// SPDX-License-Identifier: MIT
// Title: Manhattan minimum spanning tree
// Description: Minimum spanning tree of points under |dx| + |dy|, from the nearest neighbor of each octant.
// Usage:
//   auto [total, edges] = manhattanMst(ps);   // edges: n - 1 pairs of indices in ps
//   integer coordinates with |x|, |y| <= 1e9;  repeated points are joined with weight 0
//   n <= 1 gives {0, {}}
// Complexity: O(n log n).
// Requires: geometry/point
template <class T>
pair<long long, vector<pair<int, int>>> manhattanMst(const vector<Point<T>> &ps) {
    static_assert(is_integral_v<T>);
    int n = (int)ps.size();
    vector<tuple<long long, int, int>> cand;  // (length, i, j), at most 4n
    vector<long long> x(n), y(n);
    for (int i = 0; i < n; i++) x[i] = ps[i].x, y[i] = ps[i].y;
    // each turn looks at one octant of dx >= dy >= 0; its opposite comes with the same edge
    for (int turn = 0; turn < 4; turn++) {
        if (turn == 1 || turn == 3) swap(x, y);
        if (turn == 2)
            for (auto &v : x) v = -v;
        vector<long long> keys(n);
        for (int i = 0; i < n; i++) keys[i] = x[i] - y[i];
        sort(keys.begin(), keys.end());
        vector<int> order(n);
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int i, int j) {
            return make_pair(y[i], x[i] - y[i]) > make_pair(y[j], x[j] - y[j]);
        });
        // Fenwick tree for the suffix (by x - y) minimum of x + y among the points seen
        vector<pair<long long, int>> best(n + 1, {LLONG_MAX, -1});
        for (int i : order) {
            int pos = n - int(lower_bound(keys.begin(), keys.end(), x[i] - y[i]) - keys.begin());
            pair<long long, int> found{LLONG_MAX, -1};
            for (int k = pos; k > 0; k -= k & -k) found = min(found, best[k]);
            if (int j = found.second; j >= 0)
                cand.push_back({abs(x[i] - x[j]) + abs(y[i] - y[j]), i, j});
            for (int k = pos; k <= n; k += k & -k) best[k] = min(best[k], {x[i] + y[i], i});
        }
    }
    sort(cand.begin(), cand.end());
    vector<int> up(n);
    iota(up.begin(), up.end(), 0);
    auto find = [&](int v) {
        while (up[v] != v) v = up[v] = up[up[v]];
        return v;
    };
    pair<long long, vector<pair<int, int>>> tree{0, {}};
    for (auto [w, i, j] : cand) {
        int a = find(i), b = find(j);
        if (a == b) continue;
        up[a] = b;
        tree.first += w;
        tree.second.push_back({i, j});
    }
    return tree;
}
