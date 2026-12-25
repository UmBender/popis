#include "test.h"
#include "graphs/dinic.cpp"
#include "graphs/bounded-flow.cpp"
using ll = long long;

int main() {
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(2, 5), m = (int)test::rnd(0, 7);
        int s = (int)test::rnd(0, n - 1), t = (s + (int)test::rnd(1, n - 1)) % n;
        ll scale = it % 2 ? (ll)1e12 : 1;  // same structure with 64-bit values
        BoundedFlow<ll> b(n);
        vector<array<ll, 4>> edges;
        for (int e = 0; e < m; e++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            ll lo = test::rnd(0, 3) ? 0 : test::rnd(0, 2), hi = lo + test::rnd(0, 2);
            CHECK_EQ(b.addEdge(u, v, lo * scale, hi * scale), e);
            edges.push_back({u, v, lo, hi});
        }
        // brute: every integer flow within the bounds
        bool circulation = false;
        ll best = -1;
        vector<ll> x(m);
        for (int e = 0; e < m; e++) x[e] = edges[e][2];
        while (true) {
            vector<ll> bal(n, 0);
            for (int e = 0; e < m; e++) bal[edges[e][0]] -= x[e], bal[edges[e][1]] += x[e];
            bool inner = true;
            for (int v = 0; v < n; v++)
                if (v != s && v != t && bal[v]) inner = false;
            if (inner && bal[t] == 0) circulation = true;
            if (inner && bal[t] >= 0) best = max(best, bal[t]);
            int e = 0;
            while (e < m && x[e] == edges[e][3]) x[e] = edges[e][2], e++;
            if (e == m) break;
            x[e]++;
        }
        auto check = [&](ll value, bool isCirculation) {
            vector<ll> bal(n, 0);
            for (int e = 0; e < m; e++) {
                ll f = b.flowOn(e);
                CHECK(edges[e][2] * scale <= f && f <= edges[e][3] * scale);
                bal[edges[e][0]] -= f, bal[edges[e][1]] += f;
            }
            for (int v = 0; v < n; v++)
                if (isCirculation || (v != s && v != t)) CHECK_EQ(bal[v], 0LL);
            CHECK_EQ(bal[t], value);
        };
        CHECK_EQ(b.feasible(), circulation);
        if (circulation) check(0, true);
        ll got = b.flow(s, t);
        CHECK_EQ(got, best < 0 ? -1LL : best * scale);
        if (best >= 0) check(got, false);
    }
    BoundedFlow d(2);  // default type
    d.addEdge(0, 1, 2, 5);
    CHECK(!d.feasible());
    CHECK_EQ(d.flow(0, 1), 5LL);
    // an infeasible call keeps the flows of the last feasible one
    BoundedFlow<ll> k(3);
    k.addEdge(0, 1, 0, 5), k.addEdge(1, 2, 2, 4);
    CHECK_EQ(k.flow(0, 2), 4LL);
    CHECK(!k.feasible());
    CHECK_EQ(k.flowOn(0), 4LL);
    CHECK_EQ(k.flowOn(1), 4LL);
}
