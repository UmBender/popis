#include "test.h"
#include "graphs/hungarian.cpp"
using ll = long long;

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 7), m = n ? (int)test::rnd(n, 8) : 0;
        // small ranges give ties, the large one needs 64 bits
        ll range = vector<ll>{2, 20, 1000000000000LL}[test::rnd(0, 2)];
        vector<vector<ll>> a(n);
        for (auto &row : a) row = test::rndVec<ll>(m, -range, range);
        // every permutation of the columns: the first n are the assignment
        vector<int> perm(m);
        iota(perm.begin(), perm.end(), 0);
        ll best = LLONG_MAX;
        do {
            ll sum = 0;
            for (int i = 0; i < n; i++) sum += a[i][perm[i]];
            best = min(best, sum);
        } while (next_permutation(perm.begin(), perm.end()));
        auto [cost, col] = hungarian(a);
        CHECK_EQ(cost, best);
        CHECK_EQ((int)col.size(), n);
        vector<char> used(m, 0);
        ll sum = 0;
        for (int i = 0; i < n; i++) {
            CHECK(0 <= col[i] && col[i] < m && !used[col[i]]);
            used[col[i]] = 1, sum += a[i][col[i]];
        }
        CHECK_EQ(sum, cost);
    }
}
