#include "test.h"
#include "techniques/count-inversions.cpp"
using ll = long long;

template <class T> ll brute(const vector<T> &a) {
    ll inv = 0;
    for (size_t j = 0; j < a.size(); j++)
        for (size_t i = 0; i < j; i++) inv += a[j] < a[i];
    return inv;
}

int main() {
    CHECK_EQ(countInversions(vector<int>{}), 0LL);
    CHECK_EQ(countInversions(vector<int>{7}), 0LL);
    CHECK_EQ(countInversions(vector<int>{2, 2, 2}), 0LL);
    CHECK_EQ(countInversions(vector<string>{"b", "a", "c", "ab"}), 3LL);

    for (int it = 0; it < 2000; it++) {
        int n = (int)test::rnd(0, 50);
        ll top = it % 2 ? 4 : (ll)1e18;  // half of the runs with many repeated values
        vector<ll> a = test::rndVec<ll>(n, -top, top), before = a;
        CHECK_EQ(countInversions(a), brute(a));
        CHECK_EQ(a, before);
    }

    // the answer does not fit in 32 bits
    int n = 100000;
    vector<int> down(n);
    iota(down.rbegin(), down.rend(), 0);
    CHECK_EQ(countInversions(down), (ll)n * (n - 1) / 2);
}
