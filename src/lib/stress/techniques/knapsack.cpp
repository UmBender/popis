#include "test.h"
#include "techniques/knapsack.cpp"
using ll = long long;

static vector<ll> naive(const vector<int> &w, const vector<ll> &v, int cap) {
    int n = (int)w.size();
    vector<ll> best(cap + 1, 0);
    for (int mask = 0; mask < (1 << n); mask++) {
        int weight = 0;
        ll value = 0;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) weight += w[i], value += v[i];
        for (int c = weight; c <= cap; c++) best[c] = max(best[c], value);
    }
    return best;
}

int main() {
    CHECK_EQ(knapsack({}, {}, 0), vector<ll>{0});
    CHECK_EQ(knapsack({0}, {5}, 1), (vector<ll>{5, 5}));  // a weightless item counts once
    CHECK_EQ(knapsack({2}, {7}, 5), (vector<ll>{0, 0, 7, 7, 7, 7}));
    CHECK_EQ(knapsack({9}, {7}, 2), (vector<ll>{0, 0, 0}));
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 10), cap = (int)test::rnd(0, 30);
        vector<int> w = test::rndVec<int>(n, 0, 12);
        vector<ll> v = test::rndVec<ll>(n, -5, 1000000000);
        CHECK_EQ(knapsack(w, v, cap), naive(w, v, cap));
    }
}
