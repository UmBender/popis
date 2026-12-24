#include "test.h"
#include "graphs/min-mean-cycle.cpp"

int main() {
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(1, 7), m = (int)test::rnd(0, 14);
        long long lo = test::rnd(-9, 0), hi = test::rnd(0, 9);
        vector<tuple<int, int, long long>> edges;
        for (int i = 0; i < m; i++)
            edges.emplace_back((int)test::rnd(0, n - 1), (int)test::rnd(0, n - 1), test::rnd(lo, hi));
        // every simple cycle, walked from its smallest vertex
        bool found = false;
        long long p = 0, q = 1;
        vector<bool> used(n, false);
        auto dfs = [&](auto self, int start, int v, long long sum, int len) -> void {
            for (auto [a, b, w] : edges) {
                if (a != v) continue;
                if (b == start) {
                    long long s = sum + w, l = len + 1;
                    if (!found || s * q < p * l) found = true, p = s, q = l;
                } else if (b > start && !used[b]) {
                    used[b] = true;
                    self(self, start, b, sum + w, len + 1);
                    used[b] = false;
                }
            }
        };
        for (int s = 0; s < n; s++) dfs(dfs, s, s, 0, 0);
        auto got = minMeanCycle(n, edges);
        CHECK_EQ(got.has_value(), found);
        if (found) {
            long long g = gcd(p, q);
            CHECK_EQ(*got, (pair<long long, long long>(p / g, q / g)));
        }
    }
}
