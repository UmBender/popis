#include "test.h"
#include "geometry/point.cpp"
#include "geometry/segment-intersection.cpp"

using P = Point<long long>;
using D = Point<double>;

// lattice points of a closed segment: a + k * step, k = 0..g
static set<P> lattice(P a, P b) {
    long long g = gcd(b.x - a.x, b.y - a.y);
    if (!g) return {a};
    P step{(b.x - a.x) / g, (b.y - a.y) / g};
    set<P> res;
    for (long long k = 0; k <= g; k++) res.insert(a + step * k);
    return res;
}

// parametric solution for crossing directions; otherwise the common points of two parallel
// segments, whose ends are lattice points
static vector<D> naive(P a, P b, P c, P d) {
    P r = b - a, s = d - c, w = c - a;
    long long den = r.cross(s);
    if (den) {
        long long t = w.cross(s), u = w.cross(r);
        if (den < 0) den = -den, t = -t, u = -u;
        if (t < 0 || t > den || u < 0 || u > den) return {};
        return {D{a.x + double(t) * r.x / den, a.y + double(t) * r.y / den}};
    }
    set<P> x = lattice(a, b), y = lattice(c, d);
    vector<P> common;
    set_intersection(x.begin(), x.end(), y.begin(), y.end(), back_inserter(common));
    if (common.empty()) return {};
    if (common.size() == 1) return {D(common[0])};
    return {D(common.front()), D(common.back())};
}

static void same(const vector<D> &got, const vector<D> &want, double k, D off) {
    CHECK_EQ(got.size(), want.size());
    for (size_t i = 0; i < got.size(); i++) {
        CHECK_NEAR(got[i].x, want[i].x * k + off.x, 1e-9);
        CHECK_NEAR(got[i].y, want[i].y * k + off.y, 1e-9);
    }
}

int main() {
    vector<P> grid;
    for (int x = 0; x < 5; x++)
        for (int y = 0; y < 5; y++) grid.push_back({x, y});
    // the same figure, stretched to the coordinate limit, where the products need 64 bits
    const long long K = 500000000;
    const P O{-1000000000, -1000000000};
    int sizes[3] = {0, 0, 0};
    for (P a : grid)
        for (P b : grid)
            for (P c : grid)
                for (P d : grid) {
                    auto want = naive(a, b, c, d);
                    sizes[want.size()]++;
                    CHECK_EQ(segmentsIntersect(a, b, c, d), !want.empty());
                    same(segmentIntersection(a, b, c, d), want, 1, D{0, 0});
                    P A = a * K + O, B = b * K + O, C = c * K + O, E = d * K + O;
                    CHECK_EQ(segmentsIntersect(A, B, C, E), !want.empty());
                    same(segmentIntersection(A, B, C, E), want, double(K), D(O));
                }
    CHECK(sizes[0] > 0), CHECK(sizes[1] > 0), CHECK(sizes[2] > 0);
}
