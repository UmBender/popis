// SPDX-License-Identifier: MIT
// Title: Inversion count by merge sort
// Description: Number of pairs i < j with a[i] > a[j], counted while merging the sorted halves.
// Usage:
//   long long inv = countInversions(a);   // a is taken by value: the caller's vector is unchanged
//   Equal elements are not an inversion. T only needs operator<.
//   inv is also the least number of adjacent swaps that sorts a.
// Complexity: O(n log n) time, O(n) memory.
// Verify: https://www.spoj.com/problems/INVCNT/
template <class T> long long sortCounting(vector<T> &a, vector<T> &buf, int l, int r) {
    if (r - l < 2) return 0;
    int mid = l + (r - l) / 2;
    long long inv = sortCounting(a, buf, l, mid) + sortCounting(a, buf, mid, r);
    int i = l, j = mid;
    for (int k = l; k < r; k++) {
        bool takeRight = i == mid || (j < r && a[j] < a[i]);
        if (takeRight) {
            inv += mid - i;  // a[j] is smaller than everything left in a[i, mid)
            buf[k] = a[j++];
        } else {
            buf[k] = a[i++];
        }
    }
    copy(buf.begin() + l, buf.begin() + r, a.begin() + l);
    return inv;
}

template <class T> long long countInversions(vector<T> a) {
    vector<T> buf(a.size());
    return sortCounting(a, buf, 0, (int)a.size());
}
