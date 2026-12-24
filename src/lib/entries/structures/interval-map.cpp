// SPDX-License-Identifier: MIT
// Title: Interval map (Chtholly)
// Description: Array of n values kept as constant stretches, with range assignment.
// Usage:
//   IntervalMap<> a(n, x);
//   a.assign(l, r, x);  a.get(i)
//   a.forEach(l, r, f)        f(a, b, value) on each constant stretch of [l, r), left to right
// Complexity: O(log n) amortized per assign; forEach is O(log n + stretches).
template <class T = long long> struct IntervalMap {
    int n;
    map<int, T> s;  // first index of each stretch -> its value
    IntervalMap(int n, T x) : n(n) {
        if (n > 0) s.emplace(0, x);
    }
    // makes a stretch start at i and returns it
    typename map<int, T>::iterator split(int i) {
        if (i >= n) return s.end();
        auto it = prev(s.upper_bound(i));
        if (it->first == i) return it;
        return s.emplace_hint(next(it), i, it->second);
    }
    void assign(int l, int r, T x) {
        if (l >= r) return;
        auto last = split(r), first = split(l);
        s.erase(first, last);
        s.emplace_hint(last, l, x);
    }
    T get(int i) const { return prev(s.upper_bound(i))->second; }
    template <class F> void forEach(int l, int r, F f) const {
        if (l >= r) return;
        for (auto it = prev(s.upper_bound(l)); it != s.end() && it->first < r; ++it) {
            auto after = next(it);
            f(max(l, it->first), min(r, after == s.end() ? n : after->first), it->second);
        }
    }
};
