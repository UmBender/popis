#include "test.h"
#include "techniques/bounded-knapsack.cpp"
using ll = long long;

// 0/1 knapsack over every copy, by exact weight
static vector<ll> naive(const vector<Item> &items, int cap) {
    vector<ll> dp(cap + 1, UNREACHABLE);
    dp[0] = 0;
    for (const Item &item : items)
        for (int copy = 0; copy < item.count; copy++)
            for (int c = cap; c >= 0; c--)
                if (c >= item.weight && dp[c - item.weight] != UNREACHABLE)
                    dp[c] = max(dp[c], dp[c - item.weight] + item.value);
    return dp;
}

int main() {
    CHECK_EQ(boundedKnapsack({}, 0), vector<ll>{0});
    CHECK_EQ(boundedKnapsack({{2, 7, 0}}, 3), (vector<ll>{0, UNREACHABLE, UNREACHABLE, UNREACHABLE}));
    CHECK_EQ(boundedKnapsack({{0, 5, 3}}, 1), (vector<ll>{15, UNREACHABLE}));
    CHECK_EQ(boundedKnapsack({{0, -5, 3}}, 0), vector<ll>{0});
    CHECK_EQ(boundedKnapsack({{1, -2, 2}}, 3), (vector<ll>{0, -2, -4, UNREACHABLE}));
    CHECK_EQ(boundedKnapsack({{2000000000, 1, 5}}, 1), (vector<ll>{0, UNREACHABLE}));
    for (int it = 0; it < 20000; it++) {
        vector<Item> items(test::rnd(0, 7));
        for (Item &item : items)
            item = {(int)test::rnd(0, 9), test::rnd(-20, 1000), (int)test::rnd(0, 6)};
        int cap = (int)test::rnd(0, 40);
        CHECK_EQ(boundedKnapsack(items, cap), naive(items, cap));
    }
}
