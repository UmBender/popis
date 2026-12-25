#include "test.h"
#include "graphs/centroid-decomposition.cpp"
#include "math/fft.cpp"
#include "graphs/tree-distance-histogram.cpp"

void compare(const vector<vector<int>> &g) {
    int n = (int)g.size();
    vector<long long> want(n);
    for (int s = 0; s < n; s++) {
        vector<int> dist(n, -1), queue{s};
        dist[s] = 0;
        for (int i = 0; i < (int)queue.size(); i++)
            for (int u : g[queue[i]])
                if (dist[u] == -1) {
                    dist[u] = dist[queue[i]] + 1, queue.push_back(u);
                    if (u > s) want[dist[u]]++;
                }
    }
    CHECK(distanceHistogram(g) == want);
}

int main() {
    compare({});
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, 80), shape = it % 4;  // path, star, random tree, forest
        vector<vector<int>> g = test::rndTree(n, shape == 0 ? 1 : 0);
        if (shape == 1 || shape == 3) {
            g.assign(n, {});
            for (int v = 1; v < n; v++) {
                if (shape == 3 && test::rnd(0, 5) == 0) continue;
                int u = shape == 1 ? 0 : (int)test::rnd(0, v - 1);
                g[u].push_back(v), g[v].push_back(u);
            }
        }
        compare(g);
    }
    // long inputs, where the convolutions are large
    compare(test::rndTree(3000, 1));
    compare(test::rndTree(3000, 3));
}
