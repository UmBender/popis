#include "test.h"
#include "math/solve-linear-binary.cpp"

int main() {
    for (int it = 0; it < 2000; it++) {
        int n = (int)test::rnd(0, 14), m = (int)test::rnd(1, 12);
        vector<bitset<16>> a(n);
        vector<int> b(n);
        int density = (int)test::rnd(1, 4);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) a[i][j] = test::rnd(0, density) == 0;
            b[i] = (int)test::rnd(0, 1);
        }
        auto satisfies = [&](unsigned x, bool homogeneous) {
            for (int i = 0; i < n; i++)
                if ((__builtin_popcount((unsigned)a[i].to_ulong() & x) & 1) != (homogeneous ? 0 : b[i])) return false;
            return true;
        };
        set<unsigned> solutions, kernel;
        for (unsigned x = 0; x < (1u << m); x++) {
            if (satisfies(x, false)) solutions.insert(x);
            if (satisfies(x, true)) kernel.insert(x);
        }
        auto s = solveLinearBinary(a, b, m);
        CHECK_EQ(1 << (m - s.rank), (int)kernel.size());
        CHECK_EQ((int)s.basis.size(), m - s.rank);
        CHECK_EQ(s.ok, !solutions.empty());
        set<unsigned> span = {0};
        for (auto &v : s.basis) {
            set<unsigned> next = span;
            for (unsigned x : span) next.insert(x ^ (unsigned)v.to_ulong());
            span = next;
        }
        CHECK(span == kernel);
        if (s.ok)
            CHECK(solutions.count((unsigned)s.x.to_ulong()));
        else
            CHECK(s.x.none());
    }
}
