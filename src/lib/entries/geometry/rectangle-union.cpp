// SPDX-License-Identifier: MIT
// Title: Union of rectangles
// Description: Area of the union of axis-aligned rectangles, by a sweep over x with a cover-count segment tree.
// Usage:
//   __int128 a = rectangleUnionArea(rs);   // rs: pairs {{x1, y1}, {x2, y2}}, each [x1, x2) x [y1, y2)
//   integer coordinates with |x|, |y| <= 1e18;  x1 >= x2 or y1 >= y2 is an empty rectangle
// Complexity: O(n log n).
// Requires: geometry/point
template <class T> __int128 rectangleUnionArea(const vector<pair<Point<T>, Point<T>>> &rs) {
    static_assert(is_integral_v<T>);
    vector<long long> ys;
    vector<tuple<long long, long long, long long, int>> events;  // (x, y1, y2, +1 or -1)
    for (auto [a, b] : rs) {
        if (a.x >= b.x || a.y >= b.y) continue;
        ys.push_back(a.y);
        ys.push_back(b.y);
        events.push_back({a.x, a.y, b.y, 1});
        events.push_back({b.x, a.y, b.y, -1});
    }
    if (events.empty()) return 0;
    sort(events.begin(), events.end());
    sort(ys.begin(), ys.end());
    ys.erase(unique(ys.begin(), ys.end()), ys.end());
    int m = (int)ys.size() - 1;  // leaf i is the strip [ys[i], ys[i + 1])
    vector<int> cover(4 * m);    // rectangles that cover the whole node and were not pushed down
    vector<long long> len(4 * m);  // covered length inside the node
    auto update = [&](auto &&self, int v, int l, int r, int ql, int qr, int d) -> void {
        if (qr <= l || r <= ql) return;
        if (ql <= l && r <= qr) {
            cover[v] += d;
        } else {
            int mid = (l + r) / 2;
            self(self, 2 * v, l, mid, ql, qr, d);
            self(self, 2 * v + 1, mid, r, ql, qr, d);
        }
        if (cover[v]) len[v] = ys[r] - ys[l];
        else len[v] = r - l == 1 ? 0 : len[2 * v] + len[2 * v + 1];
    };
    auto at = [&](long long y) { return int(lower_bound(ys.begin(), ys.end(), y) - ys.begin()); };
    __int128 area = 0;
    long long last = get<0>(events[0]);
    for (auto [x, y1, y2, d] : events) {
        area += (__int128)len[1] * (x - last);
        last = x;
        update(update, 1, 0, m, at(y1), at(y2), d);
    }
    return area;
}
