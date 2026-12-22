// SPDX-License-Identifier: MIT
// Title: Merge sort tree
// Description: Counts the elements of a range by value, on a static array: each node keeps its block sorted.
// Usage:
//   MergeSortTree<int> mst(a);          // or mst; empty
//   mst.countLess(l, r, x)              // how many of a[l, r) are < x
//   mst.countRange(l, r, lo, hi)        // how many of a[l, r) are in [lo, hi), requires lo <= hi
//   Greater than x, for integers: (r - l) - mst.countLess(l, r, x + 1).
// Complexity: O(n log n) build and memory, O(log^2 n) per query.
// Verify: https://www.spoj.com/problems/KQUERY/
template <class T> struct MergeSortTree {
    int n;
    vector<vector<T>> node;  // node[n + i] holds a[i]; node[i] merges node[2i] and node[2i + 1]
    MergeSortTree(const vector<T> &a = {}) : n((int)a.size()), node(2 * a.size()) {
        for (int i = 0; i < n; i++) node[n + i] = {a[i]};
        for (int i = n - 1; i > 0; i--) {
            const auto &x = node[2 * i], &y = node[2 * i + 1];
            node[i].resize(x.size() + y.size());
            merge(x.begin(), x.end(), y.begin(), y.end(), node[i].begin());
        }
    }
    int countLess(int l, int r, const T &x) const {
        int total = 0;
        auto visit = [&](const vector<T> &v) { total += int(lower_bound(v.begin(), v.end(), x) - v.begin()); };
        for (l += n, r += n; l < r; l /= 2, r /= 2) {
            if (l % 2) visit(node[l++]);
            if (r % 2) visit(node[--r]);
        }
        return total;
    }
    int countRange(int l, int r, const T &lo, const T &hi) const { return countLess(l, r, hi) - countLess(l, r, lo); }
};
