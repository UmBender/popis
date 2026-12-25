// SPDX-License-Identifier: MIT
// Title: Subset sum with a bitset
// Description: Which sums a subset of the weights can reach, and one subset for each.
// Usage:
//   SubsetSum r = subsetSum(w);        // weights >= 0, their total fits in an int
//   r.can[s]: true if some subset adds up to s, for s in [0, total]
//   r.subsetFor(s): indices of one such subset, increasing; requires r.can[s]
// Complexity: O(n * S / 64 + S) time, O(S) memory, S = total weight.
struct SubsetSum {
    vector<int> w;
    vector<bool> can;
    vector<int> last;  // last item of the subset of s; -1 for sum 0 and unreachable sums
    vector<int> subsetFor(int s) const {
        vector<int> items;
        for (; s > 0; s -= w[last[s]]) items.push_back(last[s]);
        reverse(items.begin(), items.end());
        return items;
    }
};
SubsetSum subsetSum(const vector<int> &w) {
    int total = accumulate(w.begin(), w.end(), 0);
    SubsetSum r{w, vector<bool>(total + 1, false), vector<int>(total + 1, -1)};
    vector<uint64_t> bits(total / 64 + 1, 0);  // bit s: s is reachable
    bits[0] = 1;
    int reach = 0;  // total of the items seen so far
    for (size_t i = 0; i < w.size(); i++) {
        if (w[i] == 0) continue;
        reach += w[i];
        int q = w[i] / 64, b = w[i] % 64;
        for (int k = reach / 64; k >= q; k--) {  // downwards: words below k are still old
            uint64_t shifted = bits[k - q] << b;
            if (b > 0 && k > q) shifted |= bits[k - q - 1] >> (64 - b);
            uint64_t fresh = shifted & ~bits[k];
            bits[k] |= fresh;
            // each sum is new only once, so item i is recorded at most once per sum
            for (; fresh; fresh &= fresh - 1) r.last[k * 64 + __builtin_ctzll(fresh)] = (int)i;
        }
    }
    for (int s = 0; s <= total; s++) r.can[s] = s == 0 || r.last[s] >= 0;
    return r;
}
