#include "test.h"
#include "graphs/triangles.cpp"

void check(int n, const vector<vector<bool>> &has) {
    vector<vector<int>> g(n);
    for (int u = 0; u < n; u++)
        for (int v = 0; v < n; v++)
            if (has[u][v]) g[u].push_back(v);
    for (auto &adj : g) shuffle(adj.begin(), adj.end(), test::gen);
    vector<array<int, 3>> want, got;
    for (int a = 0; a < n; a++)
        for (int b = a + 1; b < n; b++)
            for (int c = b + 1; c < n; c++)
                if (has[a][b] && has[a][c] && has[b][c]) want.push_back({a, b, c});
    triangles(g, [&](int u, int v, int w) {
        array<int, 3> t = {u, v, w};
        sort(t.begin(), t.end());
        got.push_back(t);
    });
    sort(got.begin(), got.end());
    CHECK(got == want);
}

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 18), shape = (int)test::rnd(0, 2);
        int split = (int)test::rnd(0, n), density = (int)test::rnd(0, 10);
        vector<vector<bool>> has(n, vector<bool>(n, false));
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++) {
                bool edge = shape == 0                    ? true                             // complete
                            : shape == 1 ? (u < split) != (v < split)                        // bipartite
                                         : test::rnd(1, 10) <= density;                      // random
                has[u][v] = has[v][u] = edge;
            }
        check(n, has);
    }
}
