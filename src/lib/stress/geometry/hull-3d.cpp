// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point-3d.cpp"
#include "geometry/hull-3d.cpp"

using P = Point3<long long>;
using W = Point3<__int128>;

W wide(P p) { return {p.x, p.y, p.z}; }

// some four of the points span a volume
bool solid(const vector<P> &ps) {
    int n = ps.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                for (int l = k + 1; l < n; l++)
                    if (wide(ps[i]).normal(wide(ps[j]), wide(ps[k])).dot(wide(ps[l]) - wide(ps[i])) != 0)
                        return true;
    return false;
}

void check(const vector<P> &ps, const vector<array<int, 3>> &faces) {
    set<pair<int, int>> edges;
    set<int> used;
    for (auto &f : faces) {
        W a = wide(ps[f[0]]), n = a.normal(wide(ps[f[1]]), wide(ps[f[2]]));
        CHECK(n != W{});
        for (auto &p : ps) CHECK(n.dot(wide(p) - a) <= 0);
        for (int k = 0; k < 3; k++) {
            CHECK(edges.insert({f[k], f[(k + 1) % 3]}).second);
            used.insert(f[k]);
        }
    }
    for (auto [u, v] : edges) CHECK(edges.count({v, u}));
    CHECK_EQ((int)used.size() - (int)edges.size() / 2 + (int)faces.size(), 2);
    set<P> places;
    for (int i : used) CHECK(places.insert(ps[i]).second);
}

int main() {
    CHECK(hull3d(vector<P>{}).empty());
    CHECK(hull3d(vector<P>{{1, 2, 3}}).empty());
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(1, 12);
        long long big = vector<long long>{1, 2, 50, 1000000000}[it % 4];
        bool flat = it % 7 == 0;
        vector<P> ps;
        for (int i = 0; i < n; i++) {
            long long x = test::rnd(-big, big), y = test::rnd(-big, big);
            ps.push_back({x, y, flat ? y : test::rnd(-big, big)});
        }
        auto faces = hull3d(ps);
        CHECK_EQ(!faces.empty(), solid(ps));
        if (!faces.empty()) check(ps, faces);
    }
    // cube grid: many coplanar, collinear and repeated points, in random order
    for (int it = 0; it < 200; it++) {
        long long side = test::rnd(1, 3), scale = it % 2 ? 1 : 300000000;
        vector<P> ps;
        for (int x = 0; x <= side; x++)
            for (int y = 0; y <= side; y++)
                for (int z = 0; z <= side; z++) ps.push_back({x * scale, y * scale, z * scale});
        ps.push_back(ps[test::rnd(0, ps.size() - 1)]);
        shuffle(ps.begin(), ps.end(), test::gen);
        auto faces = hull3d(ps);
        CHECK(!faces.empty());
        check(ps, faces);
        __int128 volume = 0;
        for (auto &f : faces) volume += wide(ps[f[0]]).dot(wide(ps[f[1]]).cross(wide(ps[f[2]])));
        __int128 edge = side * scale;
        CHECK(volume == 6 * edge * edge * edge);
    }
}
