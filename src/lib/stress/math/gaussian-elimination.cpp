#include "test.h"
#include "math/gaussian-elimination.cpp"
#include "math/modint.cpp"

// Every vector of Z_P^m, by counting in base P.
template <int P> vector<vector<int>> allVectors(int m) {
    vector<vector<int>> res = {vector<int>()};
    for (int i = 0; i < m; i++) {
        vector<vector<int>> next;
        for (auto &v : res)
            for (int d = 0; d < P; d++) next.push_back(v), next.back().push_back(d);
        res = next;
    }
    return res;
}

template <int P> void modular(int iterations) {
    using M = ModInt<P>;
    for (int it = 0; it < iterations; it++) {
        int n = (int)test::rnd(0, 5), m = n ? (int)test::rnd(0, P == 2 ? 8 : 4) : 0;
        vector<vector<int>> a(n, vector<int>(m));
        vector<int> b(n);
        bool sparse = it % 2;
        for (int i = 0; i < n; i++) {
            for (int &x : a[i]) x = sparse && test::rnd(0, 2) ? 0 : (int)test::rnd(0, P - 1);
            b[i] = (int)test::rnd(0, P - 1);
            if (i && !test::rnd(0, 3)) a[i] = a[i - 1];  // repeated rows
        }
        auto apply = [&](const vector<int> &x, int i) {
            int s = 0;
            for (int j = 0; j < m; j++) s = (s + a[i][j] * x[j]) % P;
            return s;
        };
        set<vector<int>> solutions, kernel;
        for (auto &x : allVectors<P>(m)) {
            bool sol = true, ker = true;
            for (int i = 0; i < n; i++) {
                int v = apply(x, i);
                sol &= v == b[i], ker &= v == 0;
            }
            if (sol) solutions.insert(x);
            if (ker) kernel.insert(x);
        }
        vector<vector<M>> am(n, vector<M>(m));
        vector<M> bm(b.begin(), b.end());
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) am[i][j] = a[i][j];
        auto s = solveLinear(am, bm);
        CHECK_EQ(s.ok, !solutions.empty());
        CHECK_EQ((int)s.basis.size(), m - s.rank);
        size_t size = 1;
        for (int i = 0; i < m - s.rank; i++) size *= P;
        CHECK_EQ(size, kernel.size());
        set<vector<int>> span = {vector<int>(m, 0)};
        for (auto &v : s.basis) {
            CHECK_EQ((int)v.size(), m);
            set<vector<int>> next;
            for (auto w : span)
                for (int c = 0; c < P; c++) {
                    next.insert(w);
                    for (int j = 0; j < m; j++) w[j] = (w[j] + v[j].val()) % P;
                }
            span = next;
        }
        CHECK(span == kernel);
        if (s.ok) {
            vector<int> x;
            for (M v : s.x) x.push_back(v.val());
            CHECK(solutions.count(x));
        } else {
            CHECK(s.x.empty());
        }
    }
}

// double: small integer systems built from `rank` independent rows, checked by the residual.
void real(int iterations) {
    for (int it = 0; it < iterations; it++) {
        int m = (int)test::rnd(1, 7), rank = (int)test::rnd(0, m), extra = (int)test::rnd(0, 3);
        // rows of [I | R] with shuffled columns are independent
        vector<int> perm(m);
        iota(perm.begin(), perm.end(), 0);
        shuffle(perm.begin(), perm.end(), test::gen);
        vector<vector<double>> base(rank, vector<double>(m, 0));
        for (int i = 0; i < rank; i++) {
            base[i][perm[i]] = (double)test::rnd(1, 4);
            for (int j = rank; j < m; j++) base[i][perm[j]] = (double)test::rnd(-4, 4);
        }
        vector<double> x0(m);
        for (double &x : x0) x = (double)test::rnd(-5, 5);
        vector<vector<double>> a = base;
        for (int k = 0; k < extra; k++) {
            vector<double> row(m, 0);
            for (auto &r : base) {
                int c = (int)test::rnd(-3, 3);
                for (int j = 0; j < m; j++) row[j] += c * r[j];
            }
            a.push_back(row);
        }
        shuffle(a.begin(), a.end(), test::gen);
        vector<double> b;
        for (auto &row : a) b.push_back(inner_product(row.begin(), row.end(), x0.begin(), 0.0));
        bool broken = !a.empty() && !test::rnd(0, 3);
        if (broken) a.push_back(a[0]), b.push_back(b[0] + 1);
        auto s = solveLinear(a, b);
        int cols = a.empty() ? 0 : m;
        CHECK_EQ(s.rank, rank);
        CHECK_EQ(s.ok, !broken);
        CHECK_EQ((int)s.basis.size(), cols - rank);
        for (size_t i = 0; i < a.size(); i++) {
            if (s.ok) CHECK_NEAR(inner_product(a[i].begin(), a[i].end(), s.x.begin(), 0.0), b[i], 1e-7);
            for (auto &v : s.basis) CHECK_NEAR(inner_product(a[i].begin(), a[i].end(), v.begin(), 0.0), 0, 1e-7);
        }
        if (!s.ok) CHECK(s.x.empty());
    }
}

int main() {
    modular<2>(3000);
    modular<7>(1500);
    real(5000);
    auto e = solveLinear<double>({}, {});
    CHECK(e.ok);
    CHECK_EQ(e.rank, 0);
    CHECK(e.x.empty() && e.basis.empty());
    // largest pivot: the tiny 1e-12 is not used as a pivot
    auto s = solveLinear<double>({{1e-12, 1}, {1, 1}}, {1, 2});
    CHECK(s.ok);
    CHECK_NEAR(s.x[0], 1, 1e-9);
    CHECK_NEAR(s.x[1], 1, 1e-9);
}
