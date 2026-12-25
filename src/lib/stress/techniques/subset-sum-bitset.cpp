#include "test.h"
#include "techniques/subset-sum-bitset.cpp"

static void check(const vector<int> &w) {
    int n = (int)w.size(), total = accumulate(w.begin(), w.end(), 0);
    vector<bool> expected(total + 1, false);
    for (int mask = 0; mask < (1 << n); mask++) {
        int sum = 0;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) sum += w[i];
        expected[sum] = true;
    }
    SubsetSum r = subsetSum(w);
    CHECK_EQ(r.can, expected);
    CHECK_EQ((int)r.last.size(), total + 1);
    for (int s = 0; s <= total; s++) {
        if (!expected[s]) {
            CHECK_EQ(r.last[s], -1);
            continue;
        }
        vector<int> items = r.subsetFor(s);
        int sum = 0, previous = -1;
        for (int i : items) {
            CHECK_EQ(i > previous && i < n, true);
            previous = i;
            sum += w[i];
        }
        CHECK_EQ(sum, s);
        CHECK_EQ(r.last[s], items.empty() ? -1 : items.back());
    }
}

int main() {
    check({});
    check({0});
    check({0, 0, 7});
    check({64, 64, 64});
    check({1, 63, 128, 129});
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(0, 14);
        int high = it % 3 == 0 ? 4 : it % 3 == 1 ? 40 : 200;  // repeats, then several words
        check(test::rndVec<int>(n, 0, high));
    }
}
