#include "test.h"
#include "geometry/point.cpp"
#include "geometry/delaunay.cpp"

using P = Point<long long>;

static long long orient(P a, P b, P c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

// d strictly inside the circle of the counterclockwise triangle abc: the lifted point of d
// is below the plane of the lifted triangle
static bool inside(P a, P b, P c, P d) {
    P u = b - a, v = c - a, w = d - a;
    __int128 det = (__int128)u.dist2() * orient({0, 0}, v, w) - (__int128)v.dist2() * orient({0, 0}, u, w) +
                   (__int128)w.dist2() * orient({0, 0}, u, v);
    return det < 0;
}

// twice the area of the convex hull, and the number of points on its boundary
static pair<long long, int> hull(vector<P> ps) {
    sort(ps.begin(), ps.end());
    int n = (int)ps.size();
    vector<P> h;
    for (int pass = 0; pass < 2; pass++) {
        size_t start = h.size();
        for (P q : ps) {
            while (h.size() >= start + 2 && orient(h[h.size() - 2], h.back(), q) < 0) h.pop_back();
            h.push_back(q);
        }
        h.pop_back();
        reverse(ps.begin(), ps.end());
    }
    long long area = 0;
    for (size_t i = 0; i < h.size(); i++) area += orient({0, 0}, h[i], h[(i + 1) % h.size()]);
    return {area, n < 2 ? n : (int)h.size()};
}

// total length of the spanning tree Kruskal / Prim finds; the lengths are squared
static multiset<long long> prim(const vector<P> &ps) {
    int n = (int)ps.size();
    vector<long long> near(n, LLONG_MAX);
    vector<char> in(n, 0);
    multiset<long long> used;
    for (int step = 0; step < n; step++) {
        int v = -1;
        for (int i = 0; i < n; i++)
            if (!in[i] && (v < 0 || near[i] < near[v])) v = i;
        if (step) used.insert(near[v]);
        in[v] = 1;
        for (int i = 0; i < n; i++) near[i] = min(near[i], (ps[i] - ps[v]).dist2());
    }
    return used;
}

static multiset<long long> kruskal(const vector<P> &ps, vector<pair<int, int>> edges) {
    auto length = [&](pair<int, int> e) { return (ps[e.first] - ps[e.second]).dist2(); };
    sort(edges.begin(), edges.end(), [&](auto a, auto b) { return length(a) < length(b); });
    vector<int> up(ps.size());
    iota(up.begin(), up.end(), 0);
    auto find = [&](int v) {
        while (up[v] != v) v = up[v] = up[up[v]];
        return v;
    };
    multiset<long long> used;
    for (auto e : edges)
        if (find(e.first) != find(e.second)) up[find(e.first)] = find(e.second), used.insert(length(e));
    return used;
}

static void check(const vector<P> &ps) {
    int n = (int)ps.size();
    auto triangles = delaunay(ps);
    auto edges = delaunayEdges(ps);
    set<pair<int, int>> all(edges.begin(), edges.end()), half;
    CHECK_EQ(all.size(), edges.size());
    for (auto [u, v] : edges) CHECK(0 <= u && u < v && v < n);
    CHECK(kruskal(ps, edges) == prim(ps));

    bool line = true;
    for (int i = 2; i < n; i++) line &= orient(ps[0], ps[1], ps[i]) == 0;
    if (line) {
        CHECK(triangles.empty());
        CHECK_EQ((int)edges.size(), max(n - 1, 0));
        // neighbours on the line: no third point inside the segment
        for (auto [u, v] : edges)
            for (P q : ps) CHECK(!((q - ps[u]).dot(q - ps[v]) < 0));
        return;
    }
    long long area = 0;
    for (auto [a, b, c] : triangles) {
        long long twice = orient(ps[a], ps[b], ps[c]);
        CHECK(twice > 0);
        area += twice;
        for (auto [u, v] : {pair{a, b}, pair{b, c}, pair{c, a}}) {
            CHECK(half.insert({u, v}).second); // triangles do not repeat a side
            CHECK(all.count(minmax(u, v)));
        }
        for (P q : ps) CHECK(!inside(ps[a], ps[b], ps[c], q));
    }
    auto [want, boundary] = hull(ps);
    CHECK_EQ(area, want);
    // Euler: every point is a vertex, and every edge is a side of some triangle
    CHECK_EQ((int)triangles.size(), 2 * n - 2 - boundary);
    CHECK_EQ((int)edges.size(), 3 * n - 3 - boundary);
}

static vector<P> distinct(vector<P> ps) {
    sort(ps.begin(), ps.end());
    ps.erase(unique(ps.begin(), ps.end()), ps.end());
    shuffle(ps.begin(), ps.end(), test::gen);
    return ps;
}

int main() {
    const long long M = 500000000;
    check({});
    check({{3, 4}});
    check({{1, 1}, {0, 0}});
    check({{-M, -M}, {M, M}, {-M, M}, {M, -M}});
    check({{-M, -M}, {M, M - 1}, {0, 0}, {M, M}});

    // full grids: every unit square is cocircular and every border is collinear
    for (int w = 1; w <= 8; w++)
        for (int h = 1; h <= 8; h++) {
            vector<P> ps;
            for (int x = 0; x < w; x++)
                for (int y = 0; y < h; y++) ps.push_back({x, y});
            check(distinct(ps));
        }

    // many points on one circle
    vector<P> ring;
    for (long long x = -65; x <= 65; x++)
        for (long long y = -65; y <= 65; y++)
            if (x * x + y * y == 65 * 65) ring.push_back({x, y});
    for (int it = 0; it < 2000; it++) {
        vector<P> ps = distinct(ring);
        ps.resize(test::rnd(1, (long long)ps.size()));
        long long k = test::rnd(0, 1) ? 1 : M / 65;
        for (auto &q : ps) q = q * k;
        if (test::rnd(0, 1)) ps.push_back({0, 0});
        check(ps);
    }

    // collinear sets in any direction
    for (int it = 0; it < 2000; it++) {
        P step{test::rnd(-3, 3), test::rnd(-3, 3)};
        vector<P> ps;
        for (int i = (int)test::rnd(2, 20); i > 0; i--) ps.push_back(step * test::rnd(-30, 30));
        ps = distinct(ps);
        check(ps);
        ps.push_back({test::rnd(-90, 90), test::rnd(-90, 90)}); // all but one on the line
        check(distinct(ps));
    }

    for (int it = 0; it < 20000; it++) {
        long long w = vector<long long>{1, 3, 10, 1000, M}[test::rnd(0, 4)];
        vector<P> ps(test::rnd(2, 40));
        for (auto &q : ps) q = {test::rnd(-w, w), test::rnd(-w, w)};
        check(distinct(ps));
    }
    for (int it = 0; it < 20; it++) {
        vector<P> ps(400);
        long long w = it % 2 ? 15 : M;
        for (auto &q : ps) q = {test::rnd(-w, w), test::rnd(-w, w)};
        check(distinct(ps));
    }
}
