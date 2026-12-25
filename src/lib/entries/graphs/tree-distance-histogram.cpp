// SPDX-License-Identifier: MIT
// Title: Tree distance histogram
// Description: How many vertex pairs of a forest are at each distance (centroids + FFT).
// Usage:
//   auto h = distanceHistogram(g);   // g: undirected adjacency list of a forest
//   h[d]                             // unordered pairs of distinct vertices at distance d;
//                                    // n values, h[0] = 0
// Complexity: O(n log^2 n) time, O(n) memory besides the centroid tree.
vector<long long> distanceHistogram(const vector<vector<int>> &g) {
    int n = (int)g.size();
    CentroidTree ct(g);
    vector<long long> h(n);
    // ordered pairs of depths that add up to d, counted by convolving the depth counts
    auto count = [&](const vector<double> &depths, int sign) {
        vector<double> c = fftConv(depths, depths);
        for (size_t d = 1; d < c.size() && d < (size_t)n; d++) h[d] += sign * llround(c[d]);
    };
    for (int c : ct.order) {
        vector<double> all{1};  // the centroid itself, at depth 0
        for (int s : g[c]) {
            if (ct.level[s] < ct.level[c]) continue;  // outside the component of c
            vector<double> sub{0};
            vector<pair<int, int>> layer{{s, c}}, next;
            while (!layer.empty()) {
                sub.push_back((double)layer.size());
                next.clear();
                for (auto [v, from] : layer)
                    for (int u : g[v])
                        if (u != from && ct.level[u] > ct.level[c]) next.push_back({u, v});
                layer.swap(next);
            }
            count(sub, -1);  // pairs inside one subtree do not go through c
            if (all.size() < sub.size()) all.resize(sub.size());
            for (size_t d = 0; d < sub.size(); d++) all[d] += sub[d];
        }
        count(all, 1);
    }
    for (auto &x : h) x /= 2;
    return h;
}
