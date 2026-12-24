#include "test.h"
#include "techniques/knuth-dp.cpp"

// every split of every interval: no monotonicity assumed
long long cubic(const vector<vector<long long>> &c) {
    int n = (int)c.size() - 1;
    if (n <= 1) return 0;
    vector<vector<long long>> dp(n + 1, vector<long long>(n + 1, 0));
    for (int l = n - 1; l >= 0; l--)
        for (int r = l + 2; r <= n; r++) {
            long long best = LLONG_MAX;
            for (int m = l + 1; m < r; m++) best = min(best, dp[l][m] + dp[m][r]);
            dp[l][r] = best + c[l][r];
        }
    return dp[0][n];
}

void compare(const vector<vector<long long>> &c) {
    int n = (int)c.size() - 1;
    long long got = knuthDp(n, [&](int l, int r) {
        CHECK(0 <= l && r <= n && r - l >= 2);
        return c[l][r];
    });
    CHECK_EQ(got, cubic(c));
}

// sum of non-negative values
vector<vector<long long>> sums(const vector<long long> &a) {
    int n = (int)a.size();
    vector<vector<long long>> c(n + 1, vector<long long>(n + 1, 0));
    for (int l = 0; l < n; l++)
        for (int r = l + 1; r <= n; r++) c[l][r] = c[l][r - 1] + a[r - 1];
    return c;
}

// optimal search tree: n leaves (gaps) and n - 1 keys between them
vector<vector<long long>> tree(const vector<long long> &keys, const vector<long long> &gaps) {
    int n = (int)gaps.size();
    vector<vector<long long>> c(n + 1, vector<long long>(n + 1, 0));
    for (int l = 0; l < n; l++)
        for (int r = l + 1; r <= n; r++) {
            for (int i = l; i < r; i++) c[l][r] += gaps[i];
            for (int i = l; i + 1 < r; i++) c[l][r] += keys[i];
        }
    return c;
}

int main() {
    compare(sums({}));
    compare(sums({5}));
    compare(sums(vector<long long>(30, 1000000000)));

    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(1, it % 20 ? 12 : 80);
        // small ranges give many zeros and ties
        long long hi = vector<long long>{0, 1, 3, 100, 1000000000}[test::rnd(0, 4)];
        compare(sums(test::rndVec<long long>(n, 0, hi)));
        compare(tree(test::rndVec<long long>(n - 1, 0, hi), test::rndVec<long long>(n, 0, hi)));
    }
}
