#include "test.h"
#include "geometry/point.cpp"
#include "geometry/kd-tree.cpp"

using P = Point<long long>;

static void check(const vector<P> &ps, const KdTree<long long> &tree, P p, int skip) {
    long long want = LLONG_MAX;
    for (int i = 0; i < (int)ps.size(); i++)
        if (i != skip) want = min(want, (ps[i] - p).dist2());
    auto [i, d2] = tree.nearest(p, skip);
    CHECK_EQ(d2, want);
    if (want == LLONG_MAX) {
        CHECK_EQ(i, -1);
    } else {
        CHECK(0 <= i && i < (int)ps.size() && i != skip);
        CHECK_EQ((ps[i] - p).dist2(), want);
    }
}

int main() {
    const long long M = 1000000000;
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(0, 60);
        // tiny ranges repeat points; a width of 0 puts them all on one line
        long long w = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        long long h = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        vector<P> ps(n);
        for (auto &q : ps) q = P{test::rnd(-w, w), test::rnd(-h, h)};
        KdTree<long long> tree(ps);
        for (int k = 0; k < 20; k++) {
            check(ps, tree, P{test::rnd(-M, M), test::rnd(-M, M)}, -1);  // far from the points
            check(ps, tree, P{test::rnd(-w, w), test::rnd(-h, h)}, -1);
            if (n) {
                int i = (int)test::rnd(0, n - 1);
                check(ps, tree, ps[i], i);
            }
        }
    }

    // many copies of one point must not be visited one by one
    const int N = 200000;
    KdTree<long long> same(vector<P>(N, P{7, 7}));
    for (int i = 0; i < N; i++) CHECK_EQ(same.nearest(P{M, -M}, i).second, same.nearest(P{M, -M}).second);
}
