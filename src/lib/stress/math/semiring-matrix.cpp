#include "test.h"
#include "math/semiring-matrix.cpp"
using ll = long long;

constexpr ll INF = LLONG_MAX;
ll lower(ll a, ll b) { return min(a, b); }
ll plusMin(ll a, ll b) { return a == INF || b == INF ? INF : a + b; }
int either(int a, int b) { return a | b; }
int both(int a, int b) { return a & b; }
using MinPlus = SemiringMatrix<ll, lower, plusMin, INF, 0LL>;
using Bool = SemiringMatrix<int, either, both, 0, 1>;

int main() {
    for (int it = 0; it < 600; it++) {
        int n = (int)test::rnd(1, 7), k = (int)test::rnd(0, 20);
        MinPlus a(n, n);
        Bool g(n, n);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (test::rnd(0, 2) == 0) a[i][j] = test::rnd(-20, 100), g[i][j] = 1;
        MinPlus p = a.pow(k);
        Bool q = g.pow(k);
        CHECK_EQ(p.n, n);
        for (int s = 0; s < n; s++) {
            vector<ll> dist(n, INF);
            vector<int> seen(n, 0);
            dist[s] = 0, seen[s] = 1;
            for (int step = 0; step < k; step++) {
                vector<ll> next(n, INF);
                vector<int> reach(n, 0);
                for (int u = 0; u < n; u++)
                    for (int v = 0; v < n; v++) {
                        if (dist[u] != INF && a[u][v] != INF) next[v] = min(next[v], dist[u] + a[u][v]);
                        reach[v] |= seen[u] & g[u][v];
                    }
                dist = next, seen = reach;
            }
            CHECK(p[s] == dist);
            CHECK(q[s] == seen);
        }
    }
    {  // rectangular product and the identity
        MinPlus a(1, 2), b(2, 3);
        a[0][0] = 1, a[0][1] = 5;
        b[0][2] = 10, b[1][0] = -2, b[1][2] = 3;
        MinPlus c = a * b;
        CHECK_EQ(c.n, 1);
        CHECK_EQ(c.m, 3);
        CHECK(c[0] == (vector<ll>{3, INF, 8}));
        CHECK((MinPlus::identity(1) * a).a == a.a);
    }
}
