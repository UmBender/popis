#include "test.h"
#include "techniques/lis-3d.cpp"

bool below(const array<long long, 3> &a, const array<long long, 3> &b) {
    return a[0] < b[0] && a[1] < b[1] && a[2] < b[2];
}

// every point against every smaller one
long long quadratic(vector<array<long long, 3>> ps, const vector<long long> &w) {
    int n = (int)ps.size();
    vector<int> order(n);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return ps[a] < ps[b]; });
    vector<long long> dp(n, 0);
    long long top = 0;
    for (int i : order) {
        for (int j : order)
            if (below(ps[j], ps[i])) dp[i] = max(dp[i], dp[j]);
        dp[i] += w[i];
        top = max(top, dp[i]);
    }
    return top;
}

void check(const vector<array<long long, 3>> &ps, const vector<long long> &w) {
    vector<int> chain = lis3d(ps, w);
    long long total = 0;
    for (size_t k = 0; k < chain.size(); k++) {
        CHECK(0 <= chain[k] && chain[k] < (int)ps.size());
        if (k) CHECK(below(ps[chain[k - 1]], ps[chain[k]]));
        total += w[chain[k]];
    }
    CHECK_EQ(total, quadratic(ps, w));
    if (total == 0) CHECK(chain.empty());
}

int main() {
    check({}, {});
    check({{0, 0, 0}}, {-3});
    check({{1, 1, 1}, {1, 2, 2}, {2, 1, 3}, {3, 3, 3}}, {4, 4, 4, 4});

    for (int it = 0; it < 5000; it++) {
        int n = (int)test::rnd(1, it % 20 ? 14 : 200);
        // small ranges give many equal coordinates
        long long range = vector<long long>{1, 3, 8, 1000000000000LL}[test::rnd(0, 3)];
        vector<array<long long, 3>> ps(n);
        for (auto &p : ps)
            for (auto &c : p) c = test::rnd(-range, range);
        long long lo = vector<long long>{1, -5, -10}[test::rnd(0, 2)];
        vector<long long> w = test::rndVec<long long>(n, lo, lo == -10 ? -1 : 10);
        if (it % 7 == 0)
            for (auto &x : w) x *= 100000000000LL;
        check(ps, w);
    }
}
