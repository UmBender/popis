// SPDX-License-Identifier: MIT
// Title: Hungarian algorithm
// Description: Minimum cost assignment of every row to its own column (rows <= columns).
// Usage:
//   auto [cost, col] = hungarian(a);   // a[i][j]: cost of row i in column j, a.size() <= a[0].size()
//   col[i]: the column of row i; no two rows share one
//   negative costs are fine; keep |a[i][j]| * a.size() below 1e18
//   no rows: {0, {}}
// Complexity: O(n^2 m) for n rows and m columns.
pair<long long, vector<int>> hungarian(const vector<vector<long long>> &a) {
    int n = (int)a.size();
    if (n == 0) return {0, {}};
    int m = (int)a[0].size();
    // potentials keep a[i][j] - u[i] - v[j] >= 0, with equality on assigned pairs
    vector<long long> u(n, 0), v(m + 1, 0), slack(m);
    vector<int> owner(m + 1, -1), from(m);   // owner[j]: row holding column j; m is where a search starts
    for (int row = 0; row < n; row++) {
        owner[m] = row;
        fill(slack.begin(), slack.end(), LLONG_MAX);
        vector<char> seen(m + 1, 0);
        int cur = m;
        // grow the tree of tight edges until it reaches a free column
        do {
            seen[cur] = 1;
            int i = owner[cur], next = -1;
            long long delta = LLONG_MAX;
            for (int j = 0; j < m; j++) {
                if (seen[j]) continue;
                long long reduced = a[i][j] - u[i] - v[j];
                if (reduced < slack[j]) slack[j] = reduced, from[j] = cur;
                if (slack[j] < delta) delta = slack[j], next = j;
            }
            for (int j = 0; j <= m; j++) {
                if (seen[j]) u[owner[j]] += delta, v[j] -= delta;
                else if (j < m) slack[j] -= delta;
            }
            cur = next;
        } while (owner[cur] >= 0);
        // flip the augmenting path
        for (; cur != m; cur = from[cur]) owner[cur] = owner[from[cur]];
    }
    long long total = 0;
    vector<int> col(n);
    for (int j = 0; j < m; j++)
        if (owner[j] >= 0) col[owner[j]] = j, total += a[owner[j]][j];
    return {total, col};
}
