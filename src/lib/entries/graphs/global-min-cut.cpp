// SPDX-License-Identifier: MIT
// Title: Global minimum cut (Stoer-Wagner)
// Description: Minimum cut of an undirected graph with non-negative weights, with one of its sides.
// Usage:
//   auto [value, side] = globalMinCut(w);   // w: n x n symmetric matrix, n >= 2
// side lists the vertices of one side (non-empty, not all of them); the diagonal is ignored.
// The weights must add up to a value that fits in long long.
// Complexity: O(n^3).
pair<long long, vector<int>> globalMinCut(vector<vector<long long>> w) {
    int n = (int)w.size();
    vector<vector<int>> group(n);  // original vertices merged into each one
    vector<int> alive(n);
    for (int v = 0; v < n; v++) group[v] = {v}, alive[v] = v;
    pair<long long, vector<int>> best = {LLONG_MAX, {}};
    while (alive.size() > 1) {
        vector<long long> key(n);  // weight to the vertices already taken
        vector<int> taken(n);
        int prev = -1, last = -1;
        for (size_t k = 0; k < alive.size(); k++) {
            int pick = -1;
            for (int v : alive)
                if (!taken[v] && (pick == -1 || key[v] > key[pick])) pick = v;
            taken[pick] = 1, prev = last, last = pick;
            for (int v : alive)
                if (!taken[v]) key[v] += w[pick][v];
        }
        if (key[last] < best.first) best = {key[last], group[last]};
        for (int v : alive)
            if (v != prev && v != last) w[prev][v] += w[last][v], w[v][prev] = w[prev][v];
        group[prev].insert(group[prev].end(), group[last].begin(), group[last].end());
        alive.erase(find(alive.begin(), alive.end(), last));
    }
    return best;
}
