#include "test.h"
#include "math/polynomial-roots.cpp"

vector<double> times(const vector<double>& p, const vector<double>& q) {
    vector<double> r(p.size() + q.size() - 1);
    for (size_t i = 0; i < p.size(); i++)
        for (size_t j = 0; j < q.size(); j++) r[i + j] += p[i] * q[j];
    return r;
}

void check(const vector<double>& p, double lo, double hi, const vector<double>& roots) {
    vector<double> want, got = realRoots(p, lo, hi);
    for (double x : roots)
        if (lo <= x && x <= hi) want.push_back(x);
    CHECK_EQ(got.size(), want.size());
    for (size_t i = 0; i < got.size(); i++) CHECK(fabs(got[i] - want[i]) < 1e-6);
}

int main() {
    check({}, -5, 5, {});
    check({0, 0, 0}, -5, 5, {});
    check({7}, -5, 5, {});
    check({-2, 1, 0, 0}, -5, 5, {2});
    check({-2, 1}, 3, 1, {});
    check({-2, 1}, 2, 2, {2});
    // the answer is known by construction: the product of (x - root) with separated roots
    for (int it = 0; it < 4000; it++) {
        int degree = (int)test::rnd(1, 8), complex = degree > 2 && test::rnd(0, 3) == 0;
        bool exact = test::rnd(0, 1);  // integer roots, so that p vanishes exactly on them
        vector<int> pool = {-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6};
        shuffle(pool.begin(), pool.end(), test::gen);
        vector<double> roots, p = {exact ? (test::rnd(0, 1) ? 2.0 : -1.0) : test::rndReal(0.5, 3)};
        for (int i = 0; i < degree - 2 * complex; i++) {
            roots.push_back(pool[i] + (exact ? 0 : test::rndReal(-0.25, 0.25)));
            p = times(p, {-roots.back(), 1});
        }
        if (complex) p = times(p, {1, 0, 1});  // x^2 + 1 adds no real root
        sort(roots.begin(), roots.end());
        check(p, -10, 10, roots);
        double lo = test::rnd(-7, 6) + 0.5, hi = lo + test::rnd(0, 8);
        check(p, lo, hi, roots);
        if (exact && !roots.empty()) check(p, roots[0], 10, roots);  // root on the boundary
    }
}
