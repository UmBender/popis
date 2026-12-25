// SPDX-License-Identifier: MIT
// Title: Interval cover
// Description: Fewest half-open intervals whose union contains a target interval.
// Usage:
//   optional<vector<int>> ids = intervalCover({l, r}, {{a0, b0}, {a1, b1}, ...});
//   ids: indices of the chosen intervals, from left to right; nullopt if [l, r) has a gap
//   r <= l needs no interval
// Complexity: O(n log n) time, O(n) memory.
template <class T> optional<vector<int>> intervalCover(pair<T, T> target, const vector<pair<T, T>> &iv) {
    vector<int> order(iv.size()), chosen;
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int i, int j) { return iv[i].first < iv[j].first; });
    T covered = target.first;  // [l, covered) is done
    size_t next = 0;
    int far = -1;  // among the intervals that start by covered, the one that ends last
    while (covered < target.second) {
        for (; next < order.size() && iv[order[next]].first <= covered; next++)
            if (far < 0 || iv[far].second < iv[order[next]].second) far = order[next];
        if (far < 0 || iv[far].second <= covered) return nullopt;
        chosen.push_back(far);
        covered = iv[far].second;
    }
    return chosen;
}
