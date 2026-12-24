#include "test.h"
#include "graphs/edmonds-karp.cpp"
using ll = long long;

int main() {
    for (int it = 0; it < 500; it++) {
        int n = (int)test::rnd(2, 8), m = (int)test::rnd(0, 18);
        int s = (int)test::rnd(0, n - 1), t = (s + (int)test::rnd(1, n - 1)) % n;
        ll top = it % 2 ? (ll)1e12 : 3;
        EdmondsKarp<ll> d(n);
        vector<array<ll, 3>> edges;
        for (int e = 0; e < m; e++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            ll c = test::rnd(0, top);
            CHECK_EQ(d.addEdge(u, v, c), e);
            edges.push_back({u, v, c});
        }
        ll best = LLONG_MAX;
        for (int mask = 0; mask < (1 << n); mask++) {
            if (!(mask >> s & 1) || (mask >> t & 1)) continue;
            ll cut = 0;
            for (auto [u, v, c] : edges)
                if ((mask >> u & 1) && !(mask >> v & 1)) cut += c;
            best = min(best, cut);
        }
        ll limit = test::rnd(0, top);
        ll f = d.flow(s, t, limit);
        CHECK_EQ(f, min(limit, best));
        f += d.flow(s, t);  // continues from the current flow
        CHECK_EQ(f, best);
        vector<ll> bal(n, 0);
        for (int e = 0; e < m; e++) {
            ll x = d.flowOn(e);
            CHECK(0 <= x && x <= edges[e][2]);
            bal[edges[e][0]] -= x, bal[edges[e][1]] += x;
        }
        for (int v = 0; v < n; v++)
            if (v != s && v != t) CHECK_EQ(bal[v], 0LL);
        CHECK_EQ(bal[t], f);
        auto side = d.minCut();
        CHECK(side[s] && !side[t]);
        ll cut = 0;
        for (auto [u, v, c] : edges)
            if (side[u] && !side[v]) cut += c;
        CHECK_EQ(cut, f);
    }
    EdmondsKarp d(2);  // default type
    d.addEdge(0, 1, 5);
    CHECK_EQ(d.flow(0, 1), 5LL);
}
