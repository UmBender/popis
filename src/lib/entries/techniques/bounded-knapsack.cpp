// SPDX-License-Identifier: MIT
// Title: Bounded knapsack
// Description: Best value for every exact weight, each item with a limited number of copies.
// Usage:
//   vector<long long> dp = boundedKnapsack({{weight, value, count}, ...}, cap);
//   weight >= 0, count >= 0, cap >= 0, value of any sign
//   dp[c]: largest value with total weight exactly c, or UNREACHABLE; dp[0] >= 0
// Complexity: O(n * cap) time, O(cap) memory.
struct Item {
    int weight;
    long long value;
    int count;
};
constexpr long long UNREACHABLE = LLONG_MIN;  // no selection has this weight
vector<long long> boundedKnapsack(const vector<Item> &items, int cap) {
    vector<long long> dp(cap + 1, UNREACHABLE);
    dp[0] = 0;
    for (const Item &item : items) {
        if (item.weight == 0) {  // free: take every copy if it is worth something
            for (long long &d : dp)
                if (d != UNREACHABLE) d += max(0LL, item.value) * item.count;
            continue;
        }
        vector<long long> old = dp;
        for (int r = 0; r < item.weight && r <= cap; r++) {  // weights r, r + w, r + 2w, ...
            // (k, old[r + k w] - k value) for the last count + 1 values of k, best in front
            deque<pair<int, long long>> window;
            for (int k = 0; k <= (cap - r) / item.weight; k++) {
                int c = r + k * item.weight;
                if (old[c] != UNREACHABLE) {
                    long long key = old[c] - k * item.value;
                    while (!window.empty() && window.back().second <= key) window.pop_back();
                    window.push_back({k, key});
                }
                if (!window.empty() && window.front().first < k - item.count) window.pop_front();
                if (!window.empty()) dp[c] = window.front().second + k * item.value;
            }
        }
    }
    return dp;
}
