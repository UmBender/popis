#include "test.h"
#include "graphs/maximum-clique.cpp"

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 14), density = (int)test::rnd(0, 100);
        vector<bitset<20>> g(n);
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 100) <= density) g[u][v] = g[v][u] = true;
        // every pair of the mask is (or is not) an edge
        auto all = [&](int m, bool edge) {
            for (int u = 0; u < n; u++)
                for (int v = u + 1; v < n; v++)
                    if ((m >> u & 1) && (m >> v & 1) && g[u][v] != edge) return false;
            return true;
        };
        int clique = 0, independent = 0;
        for (int m = 0; m < 1 << n; m++) {
            if (all(m, true)) clique = max(clique, __builtin_popcount(m));
            if (all(m, false)) independent = max(independent, __builtin_popcount(m));
        }
        auto verify = [&](const vector<int> &got, int size, bool edge) {
            CHECK_EQ((int)got.size(), size);
            int m = 0;
            for (int v : got) CHECK(0 <= v && v < n), m |= 1 << v;
            CHECK_EQ(__builtin_popcount(m), size);
            CHECK(all(m, edge));
        };
        verify(maximumClique(g), clique, true);
        verify(maximumIndependentSet(g), independent, false);
    }
}
