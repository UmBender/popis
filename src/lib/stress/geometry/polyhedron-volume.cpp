// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point-3d.cpp"
#include "geometry/polyhedron-volume.cpp"

using P = Point3<long long>;

int main() {
    CHECK(volume6(vector<P>{}, {}) == 0);
    for (int it = 0; it < 5000; it++) {
        long long big = it % 2 ? 5 : 1000000000;
        auto at = [&] { return test::rnd(-big, big); };
        // box of known sides, two triangles per side; corner i has bit k set on the far end of axis k
        P o{at(), at(), at()}, d{test::rnd(1, big), test::rnd(1, big), test::rnd(1, big)};
        vector<P> ps;
        for (int i = 0; i < 8; i++) ps.push_back(o + P{(i & 1) * d.x, (i >> 1 & 1) * d.y, (i >> 2 & 1) * d.z});
        vector<array<int, 3>> faces;
        for (auto [a, b, c, e] : vector<array<int, 4>>{{0, 2, 3, 1}, {4, 5, 7, 6}, {0, 1, 5, 4},
                                                       {2, 6, 7, 3}, {0, 4, 6, 2}, {1, 3, 7, 5}})
            faces.push_back({a, b, c}), faces.push_back({a, c, e});
        shuffle(faces.begin(), faces.end(), test::gen);
        __int128 want = (__int128)6 * d.x * d.y * d.z;
        CHECK(volume6(ps, faces) == want);
        for (auto &f : faces) swap(f[0], f[1]);
        CHECK(volume6(ps, faces) == -want);

        // tetrahedron with three axis legs, under a shear that keeps the volume
        long long s = test::rnd(-3, 3), x = test::rnd(1, big), y = test::rnd(1, big), z = test::rnd(1, big);
        vector<P> t{{0, 0, 0}, {x, 0, 0}, {0, y, 0}, {0, 0, z}};
        P shift{at(), at(), at()};
        for (auto &p : t) p = P{p.x + s * p.y, p.y, p.z} + shift;
        vector<array<int, 3>> tf{{0, 2, 1}, {0, 1, 3}, {0, 3, 2}, {1, 2, 3}};
        __int128 tet = (__int128)x * y * z;
        CHECK(volume6(t, tf) == tet);
        CHECK_NEAR(polyhedronVolume(t, tf), (long double)tet / 6, 1e-12);
        vector<Point3<long double>> real;
        for (auto &p : t) real.push_back({(long double)p.x, (long double)p.y, (long double)p.z});
        if (big == 5) CHECK_NEAR(polyhedronVolume(real, tf), (long double)tet / 6, 1e-9);
    }
}
