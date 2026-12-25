#include "test.h"
#include "geometry/point.cpp"
#include "geometry/planar-faces.cpp"

using P = Point<long long>;

static void check(const vector<P> &ps, const set<pair<int, int>> &edges) {
    int n = (int)ps.size();
    vector<vector<int>> g(n);
    for (auto [a, b] : edges) g[a].push_back(b), g[b].push_back(a);
    for (auto &list : g) shuffle(list.begin(), list.end(), test::gen);
    auto faces = planarFaces(ps, g);
    CHECK_EQ(n - (int)edges.size() + (int)faces.size(), 2);  // Euler
    set<pair<int, int>> seen;
    __int128 sum = 0;
    int outer = 0;
    for (const auto &face : faces) {
        __int128 twice = 0;
        for (size_t i = 0; i < face.size(); i++) {
            int a = face[i], b = face[(i + 1) % face.size()];
            CHECK(edges.count({min(a, b), max(a, b)}));
            CHECK(seen.insert({a, b}).second);  // each half-edge only once
            twice += ps[a].cross(ps[b]);
        }
        sum += twice;
        outer += twice <= 0;
    }
    CHECK_EQ((int)seen.size(), 2 * (int)edges.size());
    CHECK(sum == 0);
    CHECK_EQ(outer, 1);
}

// Triangulates the points in order of x: each new one joins every hull edge it sees.
static set<pair<int, int>> triangulate(const vector<P> &ps) {
    set<pair<int, int>> edges;
    auto join = [&](int a, int b) { edges.insert({min(a, b), max(a, b)}); };
    vector<int> upper{0}, lower{0};
    for (int i = 1; i < (int)ps.size(); i++) {
        join(upper.back(), i);
        while (upper.size() > 1 && ps[upper[upper.size() - 2]].cross(ps[upper.back()], ps[i]) > 0) {
            upper.pop_back();
            join(upper.back(), i);
        }
        upper.push_back(i);
        while (lower.size() > 1 && ps[lower[lower.size() - 2]].cross(ps[lower.back()], ps[i]) < 0) {
            lower.pop_back();
            join(lower.back(), i);
        }
        lower.push_back(i);
    }
    return edges;
}

static bool connected(int n, const set<pair<int, int>> &edges) {
    vector<int> up(n);
    iota(up.begin(), up.end(), 0);
    auto find = [&](int v) {
        while (up[v] != v) v = up[v] = up[up[v]];
        return v;
    };
    int parts = n;
    for (auto [a, b] : edges)
        if (find(a) != find(b)) up[find(a)] = find(b), parts--;
    return parts == 1;
}

int main() {
    CHECK(planarFaces(vector<P>{}, {}).empty());
    CHECK(planarFaces(vector<P>{{3, 4}}, {{}}) == vector<vector<int>>{{0}});
    const long long M = 1000000000;
    check({{-M, -M}, {M, -M}, {M, M}, {-M, M}}, {{0, 1}, {1, 2}, {2, 3}, {0, 3}, {0, 2}});

    for (int it = 0; it < 20000; it++) {
        int want = (int)test::rnd(2, 25);
        long long w = vector<long long>{2, 5, 50, M}[test::rnd(0, 3)];
        set<P> pts;
        for (int k = 0; k < want; k++) pts.insert(P{test::rnd(-w, w), test::rnd(-w, w)});
        vector<P> ps(pts.begin(), pts.end());
        int n = (int)ps.size();
        if (n < 2) continue;
        set<pair<int, int>> edges = triangulate(ps);
        CHECK(connected(n, edges));
        // removing edges while it stays connected leaves bridges, leaves and trees
        vector<pair<int, int>> order(edges.begin(), edges.end());
        shuffle(order.begin(), order.end(), test::gen);
        int keep = (int)test::rnd(0, 100);
        for (auto e : order) {
            if (test::rnd(1, 100) <= keep) continue;
            edges.erase(e);
            if (!connected(n, edges)) edges.insert(e);
        }
        check(ps, edges);
    }
}
