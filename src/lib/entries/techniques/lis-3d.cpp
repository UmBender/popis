// SPDX-License-Identifier: MIT
// Title: 3D longest increasing subsequence (CDQ)
// Description: Heaviest chain of points with all three coordinates strictly increasing.
// Usage:
//   lis3d(ps, w)   // indices of the chain, in chain order; ps[i] = {x, y, z}, w[i] its weight
//   The empty chain weighs 0, so the answer is empty when no weight is positive.
// Complexity: O(n log^2 n) time, O(n) memory.
vector<int> lis3d(const vector<array<long long, 3>> &ps, const vector<long long> &w) {
    int n = (int)ps.size();
    vector<int> order(n), rz(n), parent(n, -1), start;
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return ps[a][0] < ps[b][0]; });
    for (int k = 0; k < n; k++)  // first position of each run of equal x
        if (k == 0 || ps[order[k]][0] != ps[order[k - 1]][0]) start.push_back(k);
    int groups = (int)start.size();
    start.push_back(n);
    vector<long long> zs;
    for (const auto &p : ps) zs.push_back(p[2]);
    sort(zs.begin(), zs.end());
    for (int i = 0; i < n; i++) rz[i] = (int)(lower_bound(zs.begin(), zs.end(), ps[i][2]) - zs.begin()) + 1;

    vector<long long> best(n, 0);  // heaviest chain that i can extend
    vector<pair<long long, int>> fen(n + 1, {0, -1});  // prefix maximum over z: (weight, last point)
    auto byY = [&](int a, int b) { return ps[a][1] < ps[b][1]; };
    auto solve = [&](auto &&self, int lo, int hi) -> void {  // runs [lo, hi)
        if (hi - lo <= 1) return;  // equal x never chain
        int mid = lo + (hi - lo) / 2;
        self(self, lo, mid);
        {  // the copies are freed before the right half: O(n) memory
            vector<int> left(order.begin() + start[lo], order.begin() + start[mid]);
            vector<int> right(order.begin() + start[mid], order.begin() + start[hi]);
            sort(left.begin(), left.end(), byY);
            sort(right.begin(), right.end(), byY);
            size_t next = 0;
            for (int i : right) {
                for (; next < left.size() && ps[left[next]][1] < ps[i][1]; next++) {
                    int j = left[next];
                    for (int p = rz[j]; p <= n; p += p & -p) fen[p] = max(fen[p], {w[j] + best[j], j});
                }
                for (int p = rz[i] - 1; p > 0; p -= p & -p)
                    if (fen[p].first > best[i]) best[i] = fen[p].first, parent[i] = fen[p].second;
            }
            for (int j : left)
                for (int p = rz[j]; p <= n; p += p & -p) fen[p] = {0, -1};
        }
        self(self, mid, hi);
    };
    solve(solve, 0, groups);

    long long top = 0;
    int last = -1;
    for (int i = 0; i < n; i++)
        if (w[i] + best[i] > top) top = w[i] + best[i], last = i;
    vector<int> chain;
    for (int i = last; i >= 0; i = parent[i]) chain.push_back(i);
    reverse(chain.begin(), chain.end());
    return chain;
}
