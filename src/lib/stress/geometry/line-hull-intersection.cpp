#include "test.h"
#include "geometry/point.cpp"
#include "geometry/convex-hull.cpp"
#include "geometry/line-hull-intersection.cpp"

using P = Point<long long>;

int main() {
    int kind[4] = {0, 0, 0, 0};  // outside, one vertex, one edge, two cuts
    for (int it = 0; it < 200000; it++) {
        long long c = it % 2 ? 3 : 1000;
        vector<P> pts(test::rnd(3, 12)), h;
        for (auto &q : pts) q = P{test::rnd(-c, c), test::rnd(-c, c)};
        for (int i : convexHull(pts)) h.push_back(pts[i]);
        int n = (int)h.size();
        if (n < 3) continue;
        rotate(h.begin(), h.begin() + test::rnd(0, n - 1), h.end());
        LineHull<long long> q(h);
        P a{test::rnd(-c, c), test::rnd(-c, c)}, b{test::rnd(-c, c), test::rnd(-c, c)};
        if (it % 4 == 0) a = h[test::rnd(0, n - 1)];  // touches and contained edges
        if (it % 8 == 0) b = h[test::rnd(0, n - 1)];
        if (a == b) continue;
        P dir = b - a;
        long long best = dir.dot(h[0]);
        for (auto v : h) best = max(best, dir.dot(v));
        CHECK_EQ(dir.dot(h[q.extreme(dir)]), best);
        // brute force: every vertex on the line and every edge crossed inside
        vector<pair<int, int>> want;
        int edge = -1;
        for (int i = 0; i < n; i++) {
            int s = sgn(a.cross(b, h[i])), t = sgn(a.cross(b, h[(i + 1) % n]));
            if (s == 0) want.push_back({i, i});
            if (s == 0 && t == 0) edge = i;
            if (s * t < 0) want.push_back({i, (i + 1) % n});
        }
        if (edge >= 0) want = {{edge, (edge + 1) % n}};
        if (want.size() == 2) {
            // order by the position of the cut point along a -> b, as a fraction
            auto at = [&](pair<int, int> x) {
                if (x.first == x.second) return (long double)dir.dot(h[x.first] - a);
                P u = h[x.first], v = h[x.second];
                long double su = a.cross(b, u), sv = a.cross(b, v);
                return dir.dot(u - a) + dir.dot(v - u) * (su / (su - sv));
            };
            if (at(want[0]) > at(want[1])) swap(want[0], want[1]);
        }
        CHECK((q.intersect(a, b) == want));
        kind[want.size() == 2 ? 3 : edge >= 0 ? 2 : (int)want.size()]++;
    }
    for (int k : kind) CHECK(k > 500);
}
