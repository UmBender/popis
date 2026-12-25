#include "test.h"
#include "math/simplex.cpp"

using Mat = vector<vector<double>>;
using Vec = vector<double>;

// best c.x over the vertices of {A x <= b, x >= 0}, found by trying every set of n tight planes
pair<bool, double> vertices(Mat a, Vec b, const Vec& c) {
    int n = (int)c.size();
    for (int j = 0; j < n; j++) {
        Vec row(n);
        row[j] = -1;
        a.push_back(row), b.push_back(0);
    }
    int m = (int)b.size();
    bool found = false;
    double best = 0;
    for (int mask = 0; mask < 1 << m; mask++) {
        if (__builtin_popcount(mask) != n) continue;
        Mat s;
        for (int i = 0; i < m; i++)
            if (mask >> i & 1) s.push_back(a[i]), s.back().push_back(b[i]);
        bool singular = false;
        for (int k = 0; k < n && !singular; k++) {
            int p = k;
            for (int i = k + 1; i < n; i++)
                if (fabs(s[i][k]) > fabs(s[p][k])) p = i;
            if (fabs(s[p][k]) < 1e-9) {
                singular = true;
                break;
            }
            swap(s[p], s[k]);
            for (int i = 0; i < n; i++) {
                if (i == k) continue;
                double f = s[i][k] / s[k][k];
                for (int j = k; j <= n; j++) s[i][j] -= f * s[k][j];
            }
        }
        if (singular) continue;
        Vec x(n);
        for (int k = 0; k < n; k++) x[k] = s[k][n] / s[k][k];
        bool ok = true;
        for (int i = 0; i < m; i++)
            ok &= inner_product(x.begin(), x.end(), a[i].begin(), 0.0) <= b[i] + 1e-7;
        if (!ok) continue;
        double value = inner_product(x.begin(), x.end(), c.begin(), 0.0);
        if (!found || value > best) found = true, best = value;
    }
    return {found, best};
}

int main() {
    const double inf = numeric_limits<double>::infinity();
    {  // the classic example that cycles under the largest coefficient rule
        Simplex lp({{0.25, -60, -0.04, 9}, {0.5, -90, -0.02, 3}, {0, 0, 1, 0}}, {0, 0, 1},
                   {0.75, -150, 0.02, -6});
        Vec x;
        CHECK(test::near(lp.solve(x), 0.05));
    }
    int optimal = 0, infeasible = 0, unbounded = 0;
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(1, 3), m = (int)test::rnd(0, 5);
        int lowB = it % 3 == 0 ? 0 : -4, highB = it % 5 == 0 ? 0 : 6;  // zeros: degenerate
        Mat a(m);
        for (auto& row : a) row = test::rndVec<double>(n, -3, 3);
        Vec b = test::rndVec<double>(m, lowB, highB), c = test::rndVec<double>(n, -4, 4);
        if (m > 1 && it % 7 == 0) a[1] = a[0], b[1] = b[0];  // repeated constraint

        auto [feasible, best] = vertices(a, b, c);
        // unbounded: a direction d >= 0 with A d <= 0 and c.d > 0 (cut at sum d <= 1)
        Mat cone = a;
        Vec zero(m, 0);
        cone.push_back(Vec(n, 1)), zero.push_back(1);
        bool open = vertices(cone, zero, c).second > 1e-7;

        Simplex lp(a, b, c);
        Vec x = {-7};
        double got = lp.solve(x);
        Vec again = {-7};
        CHECK_EQ(lp.solve(again), got);
        if (!feasible) {
            infeasible++;
            CHECK_EQ(got, -inf), CHECK_EQ(x, Vec{-7});
        } else if (open) {
            unbounded++;
            CHECK_EQ(got, inf), CHECK_EQ(x, Vec{-7});
        } else {
            optimal++;
            CHECK(test::near(got, best));
            CHECK_EQ((int)x.size(), n);
            for (double v : x) CHECK(v >= -1e-7);
            for (int i = 0; i < m; i++)
                CHECK(inner_product(x.begin(), x.end(), a[i].begin(), 0.0) <= b[i] + 1e-7);
            CHECK(test::near(inner_product(x.begin(), x.end(), c.begin(), 0.0), best));
        }
    }
    CHECK(optimal > 500), CHECK(infeasible > 500), CHECK(unbounded > 500);
}
