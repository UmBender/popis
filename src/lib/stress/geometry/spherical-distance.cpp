// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point-3d.cpp"
#include "geometry/spherical-distance.cpp"

int main() {
    const long double pi = acosl(-1);
    for (int it = 0; it < 100000; it++) {
        long double lat = test::rndReal(-1.5, 1.5), lon = test::rndReal(-3.1, 3.1);
        if (it % 11 == 0) lat = it % 2 ? pi / 2 : -pi / 2;
        // walk a known angle from the first point, heading h from the north
        long double h = test::rndReal(-3.1, 3.1), r = test::rndReal(0.5, 1e9);
        long double angle = vector<long double>{0, pi, 1e-10L, pi - 1e-10L}[it % 4];
        if (it % 8 >= 4) angle = test::rndReal(0, 3.14);
        using R = Point3<long double>;
        R a{cosl(lat) * cosl(lon), cosl(lat) * sinl(lon), sinl(lat)};
        R north{-sinl(lat) * cosl(lon), -sinl(lat) * sinl(lon), cosl(lat)}, east{-sinl(lon), cosl(lon), 0};
        R b = a * cosl(angle) + (north * cosl(h) + east * sinl(h)) * sinl(angle);
        long double lat2 = atan2l(b.z, hypotl(b.x, b.y)), lon2 = atan2l(b.y, b.x);
        long double got = sphericalDistance(lat, lon, lat2, lon2, r);
        CHECK(fabsl(got - r * angle) <= 1e-15L * r);
        CHECK(fabsl(got - sphericalDistance(lat2, lon2 + 2 * pi, lat, lon, r)) <= 1e-15L * r);
    }
}
