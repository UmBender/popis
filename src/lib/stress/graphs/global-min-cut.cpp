#include "test.h"
#include "graphs/global-min-cut.cpp"
using ll = long long;

int main() {
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(2, 9);
        ll top = it % 2 ? (ll)1e12 : 3;
        int density = (int)test::rnd(0, 3);  // 0 gives a graph with no edges
        vector<vector<ll>> w(n, vector<ll>(n, 0));
        for (int u = 0; u < n; u++) {
            w[u][u] = test::rnd(0, top);  // ignored
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 3) <= density) w[u][v] = w[v][u] = test::rnd(0, top);
        }
        auto cutOf = [&](int mask) {
            ll cut = 0;
            for (int u = 0; u < n; u++)
                for (int v = 0; v < n; v++)
                    if ((mask >> u & 1) && !(mask >> v & 1)) cut += w[u][v];
            return cut;
        };
        ll best = LLONG_MAX;
        for (int mask = 1; mask + 1 < (1 << n); mask++) best = min(best, cutOf(mask));
        auto [value, side] = globalMinCut(w);
        CHECK_EQ(value, best);
        int mask = 0;
        for (int v : side) {
            CHECK(0 <= v && v < n && !(mask >> v & 1));
            mask |= 1 << v;
        }
        CHECK(mask != 0 && mask != (1 << n) - 1);
        CHECK_EQ(cutOf(mask), value);
    }
}
