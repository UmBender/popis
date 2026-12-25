#include "test.h"
#include "graphs/maximal-cliques.cpp"

int main() {
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(0, 12);
        // every tenth graph is complete
        int density = it % 10 == 0 ? 100 : (int)test::rnd(0, 100);
        vector<bitset<16>> g(n);
        vector<int> nb(n, 0);
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 100) <= density) g[u][v] = g[v][u] = true, nb[u] |= 1 << v, nb[v] |= 1 << u;
        auto isClique = [&](int m) {
            for (int v = 0; v < n; v++)
                if ((m >> v & 1) && (m & ~(1 << v) & ~nb[v])) return false;
            return true;
        };
        vector<int> want;
        for (int m = 1; m < 1 << n; m++) {
            if (!isClique(m)) continue;
            bool maximal = true;
            for (int v = 0; v < n; v++)
                if (!(m >> v & 1) && isClique(m | 1 << v)) maximal = false;
            if (maximal) want.push_back(m);
        }
        vector<int> got;
        maximalCliques(g, [&](const vector<int> &clique) {
            int m = 0;
            for (int v : clique) m |= 1 << v;
            CHECK_EQ((int)clique.size(), __builtin_popcount(m));
            got.push_back(m);
        });
        sort(got.begin(), got.end());
        CHECK(got == want);
    }
}
