#include "test.h"
#include "geometry/point.cpp"
#include "geometry/manhattan-mst.cpp"

using P = Point<long long>;

static long long length(P a, P b) { return abs(a.x - b.x) + abs(a.y - b.y); }

static void check(const vector<P> &ps) {
    int n = (int)ps.size();
    // Prim over all pairs
    long long want = 0;
    vector<long long> near(n, LLONG_MAX);
    vector<char> in(n, 0);
    for (int step = 0; step < n; step++) {
        int v = -1;
        for (int i = 0; i < n; i++)
            if (!in[i] && (v < 0 || near[i] < near[v])) v = i;
        if (step) want += near[v];
        in[v] = 1;
        for (int i = 0; i < n; i++) near[i] = min(near[i], length(ps[i], ps[v]));
    }
    auto [total, edges] = manhattanMst(ps);
    CHECK_EQ(total, want);
    CHECK_EQ((int)edges.size(), max(n - 1, 0));
    vector<int> up(n);
    iota(up.begin(), up.end(), 0);
    auto find = [&](int v) {
        while (up[v] != v) v = up[v] = up[up[v]];
        return v;
    };
    long long sum = 0;
    for (auto [i, j] : edges) {
        CHECK(find(i) != find(j));
        up[find(i)] = find(j);
        sum += length(ps[i], ps[j]);
    }
    CHECK_EQ(sum, total);
}

int main() {
    const long long M = 1000000000;
    check({});
    check({{3, 4}});
    check({{-M, -M}, {M, M}, {-M, M}, {M, -M}});

    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(2, 40);
        // tiny ranges repeat points; a width of 0 puts them all on one line
        long long w = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        long long h = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        bool diagonal = test::rnd(0, 7) == 0;
        vector<P> ps(n);
        for (auto &q : ps) {
            q = P{test::rnd(-w, w), test::rnd(-h, h)};
            if (diagonal) q.y = test::rnd(0, 1) ? q.x : -q.x;
        }
        check(ps);
    }
}
