#include "test.h"
#include "graphs/tree-diameter.cpp"

void compare(const vector<vector<pair<int, long long>>> &g) {
    int n = (int)g.size();
    long long want = 0;
    for (int s = 0; s < n; s++) {
        auto dfs = [&](auto &&self, int v, int p, long long d) -> void {
            want = max(want, d);
            for (auto [u, w] : g[v])
                if (u != p) self(self, u, v, d + w);
        };
        dfs(dfs, s, -1, 0);
    }
    auto [len, path] = treeDiameter(g);
    CHECK_EQ(len, want);
    CHECK(path.empty() == (n == 0));
    CHECK((int)set<int>(path.begin(), path.end()).size() == (int)path.size());
    long long walked = 0;
    for (size_t i = 1; i < path.size(); i++) {
        bool found = false;
        for (auto [u, w] : g[path[i - 1]])
            if (u == path[i]) found = true, walked += w;
        CHECK(found);
    }
    CHECK_EQ(walked, want);
}

int main() {
    compare({});
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(1, it % 2 ? 40 : 3);
        long long top = vector<long long>{0, 1, 5, 1000000000000}[test::rnd(0, 3)];
        vector<vector<int>> shape = test::rndTree(n);
        vector<vector<pair<int, long long>>> g(n);
        for (int v = 0; v < n; v++)
            for (int u : shape[v])
                if (u < v) {
                    long long w = test::rnd(0, top);
                    g[u].push_back({v, w}), g[v].push_back({u, w});
                }
        compare(g);
    }
}
