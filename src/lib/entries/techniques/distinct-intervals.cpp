// SPDX-License-Identifier: MIT
// Title: Distinct integers in intervals
// Description: Picks one integer in each half-open interval, all different.
// Usage:
//   auto x = distinctIntegers({{l0, r0}, {l1, r1}, ...});  // x[i] in [li, ri), or nullopt
//   an empty interval makes it impossible
// Complexity: O(n log n) time, O(n) memory.
optional<vector<long long>> distinctIntegers(const vector<pair<long long, long long>> &iv) {
    int n = iv.size();
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int i, int j) { return iv[i].first < iv[j].first; });
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> open;  // (r, i)
    vector<long long> x(n);
    long long at = 0;  // next free integer
    for (int next = 0; next < n || !open.empty(); at++) {
        if (open.empty() && (next == 0 || at < iv[order[next]].first)) at = iv[order[next]].first;
        for (; next < n && iv[order[next]].first <= at; next++)
            open.push({iv[order[next]].second, order[next]});
        auto [r, i] = open.top();  // the one that ends first
        open.pop();
        if (r <= at) return nullopt;
        x[i] = at;
    }
    return x;
}
