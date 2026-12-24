// SPDX-License-Identifier: MIT
// Title: Interval set
// Description: Union of disjoint half-open intervals [l, r), merged on insert and split on removal.
// Usage:
//   IntervalSet<> s;            // IntervalSet<int> for int coordinates
//   s.add(l, r);  s.remove(l, r);  s.contains(x);  s.total() (sum of lengths)
//   s.intervals()               the disjoint intervals in increasing order
// Complexity: O(log n) amortized per add and remove.
template <class T = long long> struct IntervalSet {
    map<T, T> s;  // l -> r, disjoint and never touching
    T sum = 0;
    void add(T l, T r) {
        if (l >= r) return;
        auto it = s.upper_bound(l);
        if (it != s.begin() && prev(it)->second >= l) --it, l = it->first;
        while (it != s.end() && it->first <= r) {
            r = max(r, it->second), sum -= it->second - it->first;
            it = s.erase(it);
        }
        s[l] = r, sum += r - l;
    }
    void remove(T l, T r) {
        if (l >= r) return;
        auto it = s.upper_bound(l);
        if (it != s.begin() && prev(it)->second > l) --it;
        while (it != s.end() && it->first < r) {
            auto [a, b] = *it;
            it = s.erase(it), sum -= b - a;
            if (a < l) s[a] = l, sum += l - a;  // what is left on each side
            if (b > r) s[r] = b, sum += b - r;
        }
    }
    bool contains(T x) const {
        auto it = s.upper_bound(x);
        return it != s.begin() && x < prev(it)->second;
    }
    T total() const { return sum; }
    vector<pair<T, T>> intervals() const { return {s.begin(), s.end()}; }
};
