#include "test.h"
#include "techniques/dnc-dp.cpp"

// every layer tries every cut: no monotonicity assumed
long long quadratic(const vector<vector<long long>> &c, int k) {
    int n = (int)c.size() - 1;
    vector<vector<long long>> dp(k + 1, vector<long long>(n + 1, LLONG_MAX));
    dp[0][0] = 0;
    for (int j = 1; j <= k; j++)
        for (int i = 1; i <= n; i++)
            for (int m = 0; m < i; m++)
                if (dp[j - 1][m] != LLONG_MAX) dp[j][i] = min(dp[j][i], dp[j - 1][m] + c[m][i]);
    return dp[k][n];
}

// every set of k - 1 cuts
long long allCuts(const vector<vector<long long>> &c, int k) {
    int n = (int)c.size() - 1;
    long long best = LLONG_MAX;
    for (int mask = 0; mask < 1 << (n - 1); mask++) {
        if (__builtin_popcount(mask) != k - 1) continue;
        long long total = 0;
        int l = 0;
        for (int r = 1; r <= n; r++)
            if (r == n || mask >> (r - 1) & 1) total += c[l][r], l = r;
        best = min(best, total);
    }
    return best;
}

void compare(const vector<vector<long long>> &c, int k) {
    int n = (int)c.size() - 1;
    long long got = dncDp(n, k, [&](int l, int r) {
        CHECK(0 <= l && l < r && r <= n);
        return c[l][r];
    });
    CHECK_EQ(got, quadratic(c, k));
    if (n <= 10) CHECK_EQ(got, allCuts(c, k));
}

// square of the sum of non-negative values
vector<vector<long long>> squares(const vector<long long> &a) {
    int n = (int)a.size();
    vector<vector<long long>> c(n + 1, vector<long long>(n + 1, 0));
    for (int l = 0; l < n; l++) {
        long long s = 0;
        for (int r = l; r < n; r++) s += a[r], c[l][r + 1] = s * s;
    }
    return c;
}

// sum of distances to the median of a sorted piece
vector<vector<long long>> medians(const vector<long long> &a) {
    int n = (int)a.size();
    vector<vector<long long>> c(n + 1, vector<long long>(n + 1, 0));
    for (int l = 0; l < n; l++)
        for (int r = l + 1; r <= n; r++)
            for (int i = l; i < r; i++) c[l][r] += llabs(a[i] - a[(l + r) / 2]);
    return c;
}

int main() {
    // one element, and values that need 64 bits
    compare(squares({7}), 1);
    for (int k = 1; k <= 4; k++) compare(squares({1000000000, 0, 1000000000, 1000000000}), k);

    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, it < 1200 ? 10 : 60);
        // small ranges give many repeated values and ties
        long long hi = vector<long long>{0, 1, 3, 100, 1000000}[test::rnd(0, 4)];
        vector<long long> a = test::rndVec<long long>(n, 0, hi);
        int k = (int)test::rnd(1, n);
        compare(squares(a), k);
        for (auto &x : a) x -= hi / 2;  // the median cost also takes negatives
        sort(a.begin(), a.end());
        compare(medians(a), k);
        compare(medians(a), n);
    }
}
