#include "test.h"
#include "math/permutation-index.cpp"
using ll = long long;

int main() {
    for (int n = 0; n <= 7; n++) {
        vector<int> p(n);
        iota(p.begin(), p.end(), 0);
        ll k = 0;
        do {
            CHECK_EQ(permutationIndex(p), k);
            CHECK(permutationAt(n, k) == p);
            k++;
        } while (next_permutation(p.begin(), p.end()));
    }
    ll f = 1;
    for (int n = 1; n <= 20; n++) {
        f *= n;
        vector<int> p(n);
        iota(p.begin(), p.end(), 0);
        CHECK_EQ(permutationIndex(p), 0LL);
        CHECK_EQ(permutationIndex(vector<int>(p.rbegin(), p.rend())), f - 1);
        for (int it = 0; it < 500; it++) {
            shuffle(p.begin(), p.end(), test::gen);
            ll k = permutationIndex(p);
            CHECK(k >= 0 && k < f && permutationAt(n, k) == p);
            ll j = test::rnd(0, f - 1);
            CHECK_EQ(permutationIndex(permutationAt(n, j)), j);
        }
    }
}
