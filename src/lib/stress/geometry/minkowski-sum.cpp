#include "test.h"
#include "geometry/point.cpp"
#include "geometry/convex-hull.cpp"
#include "geometry/minkowski-sum.cpp"

using P = Point<long long>;

static vector<P> hullOf(const vector<P> &pts) {
    vector<P> v;
    for (int i : convexHull(pts)) v.push_back(pts[i]);
    return v;
}

static vector<P> fromSmallest(vector<P> v) {
    rotate(v.begin(), min_element(v.begin(), v.end()), v.end());
    return v;
}

int main() {
    CHECK(minkowskiSum(vector<P>{}, vector<P>{{1, 1}}).empty());
    CHECK((minkowskiSum(vector<P>{{1, 2}}, vector<P>{{3, 4}}) == vector<P>{{4, 6}}));
    int size[3] = {0, 0, 0};
    for (int it = 0; it < 100000; it++) {
        // small coordinates give parallel edges, points and segments
        long long c = it % 3 == 0 ? 1 : it % 3 == 1 ? 4 : 500000000;
        auto random = [&] {
            vector<P> pts(test::rnd(1, 8));
            for (auto &q : pts) q = P{test::rnd(-c, c), test::rnd(-c, c)};
            vector<P> v = hullOf(pts);
            rotate(v.begin(), v.begin() + test::rnd(0, (int)v.size() - 1), v.end());
            return v;
        };
        vector<P> a = random(), b = random(), sums;
        for (auto u : a)
            for (auto v : b) sums.push_back(u + v);
        CHECK((minkowskiSum(a, b) == fromSmallest(hullOf(sums))));
        size[min<size_t>(a.size(), 3) - 1]++;
    }
    for (int k : size) CHECK(k > 100);
}
