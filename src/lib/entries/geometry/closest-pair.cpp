// SPDX-License-Identifier: MIT
// Title: Closest pair
// Description: The two closest points of a set, by a sweep over x with a strip ordered by y.
// Usage:
//   auto [d2, i, j] = closestPair(ps);   // d2: squared distance (long long), i < j: indices in ps
//   integer coordinates with |x|, |y| <= 1e9, so that d2 fits;  repeated points give d2 = 0
//   at least 2 points (with fewer: {LLONG_MAX, -1, -1});  among ties, any one closest pair
// Complexity: O(n log n).
// Requires: geometry/point
template <class T> tuple<long long, int, int> closestPair(const vector<Point<T>> &ps) {
    static_assert(is_integral_v<T>);
    vector<int> id(ps.size());
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int i, int j) { return ps[i] < ps[j]; });
    tuple<long long, int, int> best{LLONG_MAX, -1, -1};
    set<pair<long long, int>> strip;  // (y, index) of the points still close enough in x
    size_t tail = 0;
    for (int i : id) {
        long long x = ps[i].x, y = ps[i].y;
        long long d = (long long)sqrtl((long double)get<0>(best)) + 1;
        for (; x - ps[id[tail]].x > d; tail++) strip.erase({ps[id[tail]].y, id[tail]});
        for (auto it = strip.lower_bound({y - d, -1}); it != strip.end() && it->first <= y + d; ++it) {
            int j = it->second;
            long long dx = x - ps[j].x, dy = y - ps[j].y;
            best = min(best, make_tuple(dx * dx + dy * dy, min(i, j), max(i, j)));
            // nothing beats 0, and stopping here keeps many equal points from costing O(n^2)
            if (get<0>(best) == 0) return best;
        }
        strip.insert({y, i});
    }
    return best;
}
