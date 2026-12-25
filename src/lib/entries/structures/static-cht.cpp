// SPDX-License-Identifier: MIT
// Title: Static convex hull trick
// Description: Maximum of k·x + m over lines all known beforehand: the upper envelope, then binary search.
// Usage:
//   StaticCht cht(lines);               // vector of (k, m), in any order
//   cht.query(x)                        // largest k·x + m; requires at least one line
//   cht.pieces()                        // {from, k, m}: that line is optimal from x = from to the next from
//   Minimum: insert (-k, -m) and negate the answer.
// Complexity: O(n log n) build, O(n) memory, O(log n) per query.
// Verify: https://judge.yosupo.jp/problem/line_add_get_min
struct StaticCht {
    struct Piece {
        long long from, k, m;
    };
    vector<Piece> hull;
    explicit StaticCht(vector<pair<long long, long long>> lines) {  // (k, m)
        sort(lines.begin(), lines.end());
        for (size_t i = 0; i < lines.size(); i++) {
            auto [k, m] = lines[i];
            if (i + 1 < lines.size() && lines[i + 1].first == k) continue;  // equal slopes: keep the largest m
            __int128 from = LLONG_MIN;
            while (!hull.empty()) {
                // first integer x where the new, steeper line is strictly above the last one
                __int128 num = (__int128)hull.back().m - m, den = (__int128)k - hull.back().k;
                from = num / den - (num % den < 0) + 1;
                if (from > hull.back().from) break;
                hull.pop_back(), from = LLONG_MIN;
            }
            if (from <= LLONG_MAX) hull.push_back({(long long)from, k, m});
        }
    }
    long long query(long long x) const {
        auto it = upper_bound(hull.begin(), hull.end(), x, [](long long v, const Piece &p) { return v < p.from; });
        const Piece &p = *std::prev(it);
        return (long long)((__int128)p.k * x + p.m);
    }
    const vector<Piece> &pieces() const { return hull; }
};
