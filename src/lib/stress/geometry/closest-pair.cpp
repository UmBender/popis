#include "test.h"
#include "geometry/point.cpp"
#include "geometry/closest-pair.cpp"

using P = Point<long long>;

static void check(const vector<P> &ps) {
    int n = (int)ps.size();
    long long want = LLONG_MAX;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) want = min(want, (ps[i] - ps[j]).dist2());
    auto [d2, i, j] = closestPair(ps);
    CHECK_EQ(d2, want);
    CHECK(0 <= i && i < j && j < n);
    CHECK_EQ((ps[i] - ps[j]).dist2(), want);
}

int main() {
    CHECK(closestPair(vector<P>{}) == make_tuple(LLONG_MAX, -1, -1));
    CHECK(closestPair(vector<P>{{3, 4}}) == make_tuple(LLONG_MAX, -1, -1));
    const long long M = 1000000000;
    check({{-M, -M}, {M, M}});  // the largest squared distance

    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(2, 60);
        // tiny ranges repeat points; a width of 0 puts them all on one vertical line
        long long w = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        long long h = vector<long long>{0, 3, 30, 1000, M}[test::rnd(0, 4)];
        vector<P> ps(n);
        for (auto &q : ps) q = P{test::rnd(-w, w), test::rnd(-h, h)};
        check(ps);
    }

    // large inputs that would take forever if the strip grew with the repeats
    const int N = 200000;
    CHECK_EQ(get<0>(closestPair(vector<P>(N, P{7, 7}))), 0LL);
    vector<P> line(N);
    for (int i = 0; i < N; i++) line[i] = P{0, 5LL * i};
    shuffle(line.begin(), line.end(), test::gen);
    CHECK_EQ(get<0>(closestPair(line)), 25LL);
}
