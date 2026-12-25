#include "test.h"
#include "graphs/edge-coloring.cpp"

// every color in 0..maxdeg and no vertex with two edges of the same color
static void check(int n, const vector<pair<int, int>>& edges) {
    auto color = edgeColoring(n, edges);
    CHECK_EQ(color.size(), edges.size());
    vector<int> deg(n, 0);
    for (auto [u, v] : edges) deg[u]++, deg[v]++;
    int delta = n ? *max_element(deg.begin(), deg.end()) : 0;
    set<pair<int, int>> seen;
    for (int i = 0; i < (int)edges.size(); i++) {
        CHECK(0 <= color[i] && color[i] <= delta);
        CHECK(seen.insert({edges[i].first, color[i]}).second);
        CHECK(seen.insert({edges[i].second, color[i]}).second);
    }
}

// each pair with probability p%, in shuffled order and orientation
static vector<pair<int, int>> randomGraph(int n, int p) {
    vector<pair<int, int>> edges;
    for (int u = 0; u < n; u++)
        for (int v = u + 1; v < n; v++)
            if (test::rnd(0, 99) < p) {
                if (test::rnd(0, 1)) edges.push_back({u, v});
                else edges.push_back({v, u});
            }
    shuffle(edges.begin(), edges.end(), test::gen);
    return edges;
}

int main() {
    check(0, {});
    check(3, {});
    for (int n = 2; n <= 30; n++)
        for (int it = 0; it < 30; it++) check(n, randomGraph(n, 100));  // complete
    for (int n = 3; n <= 31; n += 2) {  // odd cycles need three colors
        vector<pair<int, int>> edges;
        for (int i = 0; i < n; i++) edges.push_back({i, (i + 1) % n});
        for (int it = 0; it < 30; it++) shuffle(edges.begin(), edges.end(), test::gen), check(n, edges);
    }
    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(1, 12);
        check(n, randomGraph(n, (int)test::rnd(5, 95)));
    }
    for (int it = 0; it < 100; it++) check(80, randomGraph(80, (int)test::rnd(5, 95)));
}
