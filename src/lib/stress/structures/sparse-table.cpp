#include "test.h"
#include "structures/sparse-table.cpp"
using ll = long long;

int minInt(int a, int b) { return min(a, b); }
ll minOp(ll x, ll y) { return min(x, y); }
ll maxOp(ll x, ll y) { return max(x, y); }
ll gcdOp(ll x, ll y) { return gcd(x, y); }

using MinTable = SparseTable<ll, minOp>;
ll firstMin(const MinTable &st) { return st.query(0, 1); }  // the type can be named in a signature

int main() {
    // the operation is part of the type
    static_assert(is_same_v<SparseTable<ll, minOp>, MinTable>);
    static_assert(!is_same_v<SparseTable<ll, minOp>, SparseTable<ll, maxOp>>);

    SparseTable<int, minInt> one(vector<int>{42});
    CHECK_EQ(one.query(0, 1), 42);

    // declared empty, assigned later; tables of one type in a vector
    MinTable later;
    later = MinTable(vector<ll>{7, 3});
    vector<MinTable> tables = {later, MinTable(vector<ll>{-1, 5})};
    CHECK_EQ(tables[0].query(0, 2), 3LL);
    CHECK_EQ(firstMin(tables[1]), -1LL);

    for (int it = 0; it < 300; it++) {
        int n = (int)test::rnd(1, 70);
        vector<ll> a = test::rndVec<ll>(n, -1e9, 1e9);
        SparseTable<ll, minOp> mn(a);
        SparseTable<ll, maxOp> mx(a);
        SparseTable<ll, gcdOp> g(a);
        for (int q = 0; q < 100; q++) {
            int l = (int)test::rnd(0, n - 1), r = (int)test::rnd(l + 1, n);
            CHECK_EQ(mn.query(l, r), *min_element(a.begin() + l, a.begin() + r));
            CHECK_EQ(mx.query(l, r), *max_element(a.begin() + l, a.begin() + r));
            ll want = 0;
            for (int i = l; i < r; i++) want = gcd(want, a[i]);
            CHECK_EQ(g.query(l, r), want);
        }
    }
}
