#include "test.h"
#include "techniques/bounded-subset-sum.cpp"

static int naive(const vector<int> &w, int t) {
    vector<bool> can(t + 1, false);
    can[0] = true;
    for (int x : w)
        for (int s = t; s >= x; s--)
            if (can[s - x]) can[s] = true;
    int s = t;
    while (!can[s]) s--;
    return s;
}

int main() {
    CHECK_EQ(boundedSubsetSum({}, 0), 0);
    CHECK_EQ(boundedSubsetSum({}, 9), 0);
    CHECK_EQ(boundedSubsetSum({0, 0}, 0), 0);
    CHECK_EQ(boundedSubsetSum({3, 4}, 0), 0);
    CHECK_EQ(boundedSubsetSum({3, 4}, 100), 7);
    CHECK_EQ(boundedSubsetSum({9, 9}, 8), 0);
    CHECK_EQ(boundedSubsetSum({6, 6, 6, 6}, 17), 12);
    CHECK_EQ(boundedSubsetSum({1, 2000000000}, 1), 1);
    CHECK_EQ(boundedSubsetSum({1, 200, 1}, 100), 2);  // the heavy item stops the prefix
    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(0, 14), high = (int)test::rnd(0, 30);
        vector<int> w = test::rndVec<int>(n, it % 4 == 0 ? high : 0, high);  // equal weights
        int total = accumulate(w.begin(), w.end(), 0);
        int t = (int)test::rnd(0, total + 5);
        CHECK_EQ(boundedSubsetSum(w, t), naive(w, t));
    }
}
