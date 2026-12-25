#include "test.h"
#include "graphs/dinic.cpp"
#include "graphs/push-relabel.cpp"
using ll = long long;

int main() {
    for (int it = 0; it < 600; it++) {
        int n = (int)test::rnd(2, 8), m = (int)test::rnd(0, 20);
        int s = (int)test::rnd(0, n - 1), t = (s + (int)test::rnd(1, n - 1)) % n;
        ll top = it % 2 ? (ll)1e12 : 3;  // small values force ties and zero capacities
        PushRelabel<ll> p(n);
        Dinic<ll> d(n);
        vector<array<ll, 3>> edges;
        for (int e = 0; e < m; e++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            ll c = test::rnd(0, top);
            CHECK_EQ(p.addEdge(u, v, c), e);
            d.addEdge(u, v, c);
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
        ll f = p.flow(s, t);
        CHECK_EQ(f, best);
        CHECK_EQ(f, d.flow(s, t));
        vector<ll> bal(n, 0);
        for (int e = 0; e < m; e++) {
            ll x = p.flowOn(e);
            CHECK(0 <= x && x <= edges[e][2]);
            bal[edges[e][0]] -= x, bal[edges[e][1]] += x;
        }
        for (int v = 0; v < n; v++)
            if (v != s && v != t) CHECK_EQ(bal[v], 0LL);
        CHECK_EQ(bal[t], f);
        auto side = p.minCut();
        CHECK(side[s] && !side[t]);
        ll cut = 0;
        for (auto [u, v, c] : edges)
            if (side[u] && !side[v]) cut += c;
        CHECK_EQ(cut, f);
        CHECK_EQ(p.flow(s, t), 0LL);  // already maximum
    }
    PushRelabel d(2);  // default type
    d.addEdge(0, 1, 5);
    CHECK_EQ(d.flow(0, 1), 5LL);
}
