#include "test.h"
#include "graphs/complement-components.cpp"

void check(int n, const vector<pair<int, int>> &edges) {
    vector<vector<int>> g(n);
    vector<vector<bool>> has(n, vector<bool>(n, false));
    for (auto [u, v] : edges) {
        g[u].push_back(v), g[v].push_back(u);
        has[u][v] = has[v][u] = true;
    }
    // label the complement, built explicitly, by the smallest vertex of each component
    vector<int> label(n, -1);
    vector<vector<int>> want;
    for (int s = 0; s < n; s++) {
        if (label[s] >= 0) continue;
        vector<int> comp = {s};
        label[s] = s;
        for (size_t i = 0; i < comp.size(); i++)
            for (int v = 0; v < n; v++)
                if (label[v] < 0 && v != comp[i] && !has[comp[i]][v]) label[v] = s, comp.push_back(v);
        sort(comp.begin(), comp.end());
        want.push_back(comp);
    }
    auto got = complementComponents(g);
    for (auto &c : got) {
        CHECK_EQ(c.front(), *min_element(c.begin(), c.end()));
        sort(c.begin(), c.end());
    }
    CHECK_EQ(got, want);
}

int main() {
    // every graph with up to 6 vertices
    for (int n = 0; n <= 6; n++) {
        vector<pair<int, int>> pairs;
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++) pairs.emplace_back(u, v);
        for (int mask = 0; mask < (1 << pairs.size()); mask++) {
            vector<pair<int, int>> edges;
            for (size_t i = 0; i < pairs.size(); i++)
                if (mask >> i & 1) edges.push_back(pairs[i]);
            check(n, edges);
        }
    }
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(7, 30), density = (int)test::rnd(0, 20);
        vector<pair<int, int>> edges;
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 20) <= density) edges.emplace_back(u, v);
        shuffle(edges.begin(), edges.end(), test::gen);
        check(n, edges);
    }
}
