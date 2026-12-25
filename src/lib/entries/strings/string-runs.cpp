// SPDX-License-Identifier: MIT
// Title: Runs (maximal repetitions)
// Description: All maximal repetitions, found as extensions of Lyndon roots.
// Usage:
//   vector<Run> runs = stringRuns(s);  // sorted by (l, r)
//   s[l, r) has smallest period p, r - l >= 2p, and it cannot be extended to either side.
// Complexity: O(n log n) time and memory (suffix arrays, LCP and sparse tables).
struct Run {
    int p, l, r;
};

vector<Run> stringRuns(const string &s) {
    int n = (int)s.size();

    // longest common prefix of the suffixes i != j of v in O(1); 0 if one is outside v
    struct Lce {
        vector<int> rank;
        vector<vector<int>> mn;  // sparse table over the LCP array

        explicit Lce(const vector<int> &v) : rank(v.size()) {
            int n = (int)v.size();
            vector<int> sa = suffixArray(v);
            for (int i = 0; i < n; i++) rank[sa[i]] = i;
            mn = {lcpArray(v, sa)};
            for (int k = 1; (1 << k) <= n; k++) {
                mn.emplace_back(n - (1 << k) + 1);
                for (int i = 0; i + (1 << k) <= n; i++)
                    mn[k][i] = min(mn[k - 1][i], mn[k - 1][i + (1 << (k - 1))]);
            }
        }
        int operator()(int i, int j) const {
            int n = (int)rank.size();
            if (max(i, j) >= n) return 0;
            int a = min(rank[i], rank[j]) + 1, b = max(rank[i], rank[j]);
            int k = __lg(b - a + 1);
            return min(mn[k][a], mn[k][b - (1 << k) + 1]);
        }
    };

    vector<int> up(s.begin(), s.end()), down(n);  // the alphabet and its reverse
    for (int i = 0; i < n; i++) down[i] = -up[i];
    Lce fwd(up), back(vector<int>(up.rbegin(), up.rend()));
    vector<int> sa = suffixArray(down), inverted(n);  // ranks in the reversed order
    for (int i = 0; i < n; i++) inverted[sa[i]] = i;

    vector<Run> runs;
    for (const vector<int> *rank : {&fwd.rank, &inverted}) {
        vector<int> st;  // starts of smaller suffixes to the right of i
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && (*rank)[st.back()] > (*rank)[i]) st.pop_back();
            // [i, j) is the longest Lyndon word that starts at i in this order
            int j = st.empty() ? n : st.back();
            st.push_back(i);
            int p = j - i;
            int l = i - back(n - i, n - j), r = j + fwd(i, j);
            if (r - l >= 2 * p) runs.push_back({p, l, r});
        }
    }
    // a run is met once per period it holds, and it has one smallest period
    sort(runs.begin(), runs.end(),
         [](const Run &a, const Run &b) { return tie(a.l, a.r) < tie(b.l, b.r); });
    auto same = [](const Run &a, const Run &b) { return a.l == b.l && a.r == b.r; };
    runs.erase(unique(runs.begin(), runs.end(), same), runs.end());
    return runs;
}
