// SPDX-License-Identifier: MIT
#include "test.h"
#include "geometry/point-3d.cpp"

using P = Point3<long long>;
using R = Point3<long double>;

// determinant of the 3x3 matrix by the sum over permutations
long long det(P a, P b, P c) {
    array<array<long long, 3>, 3> m{{{a.x, a.y, a.z}, {b.x, b.y, b.z}, {c.x, c.y, c.z}}};
    array<int, 3> p{0, 1, 2};
    long long sum = 0;
    do {
        int inversions = (p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2]);
        sum += (inversions % 2 ? -1 : 1) * m[0][p[0]] * m[1][p[1]] * m[2][p[2]];
    } while (next_permutation(p.begin(), p.end()));
    return sum;
}

// rotation by quaternion: q v q*
R quaternion(R v, long double angle, R axis) {
    using Q = array<long double, 4>;
    auto mul = [](Q a, Q b) {
        return Q{a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
                 a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
                 a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
                 a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]};
    };
    long double n = sqrtl(axis.x * axis.x + axis.y * axis.y + axis.z * axis.z);
    long double c = cosl(angle / 2), s = sinl(angle / 2) / n;
    Q r = mul(mul({c, axis.x * s, axis.y * s, axis.z * s}, {0, v.x, v.y, v.z}),
              {c, -axis.x * s, -axis.y * s, -axis.z * s});
    return {r[1], r[2], r[3]};
}

int main() {
    CHECK((P{1, 0, 0}.cross(P{0, 1, 0}) == P{0, 0, 1}));
    for (int it = 0; it < 20000; it++) {
        long long big = it % 2 ? 3 : 1000000;
        auto pick = [&] { return P{test::rnd(-big, big), test::rnd(-big, big), test::rnd(-big, big)}; };
        P a = pick(), b = pick(), c = pick();
        P n = a.cross(b);
        CHECK(n == -b.cross(a));
        CHECK_EQ(a.dot(b.cross(c)), det(a, b, c));
        CHECK(a.cross(b.cross(c)) == a.dot(c) * b - a.dot(b) * c);
        CHECK(a.normal(b, c) == b.normal(c, a));
        CHECK_EQ((b - a).dot(a.normal(b, c)), 0);
        CHECK_EQ((c - a).dot(a.normal(b, c)), 0);
        using W = Point3<__int128>;
        W u{a.x, a.y, a.z}, v{b.x, b.y, b.z};
        CHECK(u.cross(v).dot(u) == 0 && u.cross(v).dot(v) == 0);
        CHECK(u.cross(v).dist2() == u.dist2() * v.dist2() - u.dot(v) * u.dot(v));
    }
    for (int it = 0; it < 20000; it++) {
        auto pick = [] {
            return R{test::rndReal(-10, 10), test::rndReal(-10, 10), test::rndReal(-10, 10)};
        };
        R a = pick(), b = pick(), axis = pick();
        if (axis.dist() < 0.1) continue;
        long double angle = test::rndReal(-10, 10);
        R ra = a.rotate(angle, axis), rb = b.rotate(angle, axis);
        CHECK_NEAR((ra - rb).dist(), (a - b).dist(), 1e-9);
        CHECK_NEAR(ra.dot(axis), a.dot(axis), 1e-9);
        CHECK((ra - quaternion(a, angle, axis)).dist() < 1e-9);
        CHECK_NEAR(axis.unit().dist(), 1, 1e-12);
    }
}
