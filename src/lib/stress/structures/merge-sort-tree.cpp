#include "test.h"
#include "structures/merge-sort-tree.cpp"
using ll = long long;

template <class T> void checkAll(const vector<T> &a, const vector<T> &values) {
    int n = (int)a.size();
    MergeSortTree<T> mst(a);
    for (int l = 0; l <= n; l++)
        for (int r = l; r <= n; r++) {
            for (const T &x : values) {
                auto less = count_if(a.begin() + l, a.begin() + r, [&](const T &y) { return y < x; });
                CHECK_EQ(mst.countLess(l, r, x), (int)less);
            }
            const T &p = values[test::rnd(0, (ll)values.size() - 1)], &q = values[test::rnd(0, (ll)values.size() - 1)];
            const T &lo = min(p, q), &hi = max(p, q);
            auto in = count_if(a.begin() + l, a.begin() + r, [&](const T &y) { return !(y < lo) && y < hi; });
            CHECK_EQ(mst.countRange(l, r, lo, hi), (int)in);

            vector<T> sorted(a.begin() + l, a.begin() + r);
            sort(sorted.begin(), sorted.end());
            for (int k = 0; k < r - l; k++) {
                CHECK_EQ(mst.kthSmallest(l, r, k), sorted[k]);
                CHECK_EQ(mst.kthLargest(l, r, k), sorted[r - l - 1 - k]);
            }
        }
}

int main() {
    MergeSortTree<int> later;  // declared empty, assigned later
    CHECK_EQ(later.countLess(0, 0, 5), 0);
    later = MergeSortTree<int>(vector<int>{7, 3});
    CHECK_EQ(later.countLess(0, 2, 7), 1);

    // every range of every size up to 33, with many repeated values
    vector<ll> values(9);
    iota(values.begin(), values.end(), -4);
    for (int n = 0; n <= 33; n++)
        for (int it = 0; it < 4; it++) checkAll(test::rndVec<ll>(n, -3, 3), values);

    // large values, and a type that only has operator<
    for (int it = 0; it < 30; it++) {
        vector<ll> a = test::rndVec<ll>((int)test::rnd(1, 40), -(ll)1e18, (ll)1e18);
        vector<ll> xs = a;
        xs.push_back(LLONG_MIN), xs.push_back(LLONG_MAX);
        checkAll(a, xs);
    }
    checkAll(vector<string>{"b", "a", "c", "ab", "b"}, vector<string>{"", "a", "ab", "b", "z"});
}
