#include "test.h"
#include "structures/segtree.cpp"
using ll = long long;

ll addOp(ll x, ll y) { return x + y; }
ll zero() { return 0; }
int maxOp(int x, int y) { return max(x, y); }
int minOp(int x, int y) { return min(x, y); }
int negInf() { return INT_MIN; }
int posInf() { return INT_MAX; }
string catOp(string x, string y) { return x + y; }
string emptyStr() { return ""; }
using P = pair<int, int>;
P maxCount(P x, P y) {
    if (x.first != y.first) return x.first > y.first ? x : y;
    return P{x.first, x.second + y.second};
}
P maxCountE() { return P{INT_MIN, 0}; }
// composition of affine maps x -> a x + b (mod p), applied left to right: non-commutative
using F = pair<ll, ll>;
const ll MOD = 998244353;
F affOp(F f, F g) { return F{f.first * g.first % MOD, (f.second * g.first + g.second) % MOD}; }
F affId() { return F{1, 0}; }

using SumTree = Segtree<ll, addOp, zero>;
ll total(const SumTree &seg) { return seg.all(); }  // the type can be named in a signature

template <class T, T (*op)(T, T), T (*e)()> void stress(T lo, T hi) {
    for (int it = 0; it < 150; it++) {
        int n = (int)test::rnd(1, 40);
        vector<T> a = test::rndVec<T>(n, lo, hi);
        Segtree<T, op, e> seg(a);
        auto brute = [&](int l, int r) {
            T x = e();
            for (int i = l; i < r; i++) x = op(x, a[i]);
            return x;
        };
        for (int q = 0; q < 150; q++) {
            int type = (int)test::rnd(0, 4);
            if (type == 0) {
                int i = (int)test::rnd(0, n - 1);
                T x = (T)test::rnd((ll)lo, (ll)hi);
                seg.set(i, x), a[i] = x;
            } else if (type == 1) {
                int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
                CHECK_EQ(seg.query(l, r), brute(l, r));
                CHECK_EQ(seg.all(), brute(0, n));
            } else if (type == 2) {
                int i = (int)test::rnd(0, n - 1);
                CHECK_EQ(seg.get(i), a[i]);
            } else if (type == 3) {
                // maxRight with a monotone predicate on the running aggregate
                int l = (int)test::rnd(0, n);
                T bound = (T)test::rnd((ll)lo, (ll)hi * 3);
                auto pred = [&](T x) { return x <= bound; };
                int want = l;
                while (want < n && pred(brute(l, want + 1))) want++;
                if (pred(e())) CHECK_EQ(seg.maxRight(l, pred), want);
            } else {
                int r = (int)test::rnd(0, n);
                T bound = (T)test::rnd((ll)lo, (ll)hi * 3);
                auto pred = [&](T x) { return x <= bound; };
                int want = r;
                while (want > 0 && pred(brute(want - 1, r))) want--;
                if (pred(e())) CHECK_EQ(seg.minLeft(r, pred), want);
            }
        }
    }
}

int main() {
    // the operations are part of the type: same ops, same type; other ops, other type
    static_assert(is_same_v<Segtree<int, minOp, posInf>, Segtree<int, minOp, posInf>>);
    static_assert(!is_same_v<Segtree<int, minOp, posInf>, Segtree<int, maxOp, negInf>>);

    // sum (non-negative so maxRight/minLeft predicates are monotone)
    stress<ll, addOp, zero>(0LL, 100LL);
    // max
    stress<int, maxOp, negInf>(-50, 50);
    // min with a size-constructed tree
    Segtree<int, minOp, posInf> mn(5);
    CHECK_EQ(mn.query(0, 5), INT_MAX);
    mn.set(3, 7), mn.set(1, 9);
    CHECK_EQ(mn.query(0, 5), 7);
    CHECK_EQ(mn.query(0, 3), 9);
    CHECK_EQ(mn.query(2, 2), INT_MAX);

    // declared empty, assigned later; trees of one type in a vector and compared through one function
    SumTree later;
    CHECK_EQ(later.all(), 0LL);
    later = SumTree(vector<ll>{1, 2, 3});
    vector<SumTree> trees = {later, SumTree(vector<ll>{4, 5}), SumTree(3)};
    trees[2].set(1, 10);
    CHECK_EQ(total(trees[0]), 6LL);
    CHECK_EQ(total(trees[1]), 9LL);
    CHECK_EQ(total(trees[2]), 10LL);
    CHECK(total(trees[1]) < total(trees[2]));

    // non-commutative op: string concatenation keeps order
    Segtree<string, catOp, emptyStr> cat(vector<string>{"a", "b", "c", "d"});
    CHECK_EQ(cat.query(1, 4), string("bcd"));
    cat.set(2, "X");
    CHECK_EQ(cat.all(), string("abXd"));

    // struct values: (max, count of max)
    Segtree<P, maxCount, maxCountE> cnt(vector<P>{{3, 1}, {5, 1}, {5, 1}, {1, 1}});
    CHECK_EQ(cnt.all(), P(5, 2));

    // random non-commutative op
    for (int it = 0; it < 100; it++) {
        int n = (int)test::rnd(1, 30);
        vector<F> a(n);
        for (auto &f : a) f = {test::rnd(0, MOD - 1), test::rnd(0, MOD - 1)};
        Segtree<F, affOp, affId> seg(a);
        for (int q = 0; q < 100; q++) {
            int i = (int)test::rnd(0, n - 1);
            a[i] = {test::rnd(0, MOD - 1), test::rnd(0, MOD - 1)}, seg.set(i, a[i]);
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            F want = affId();
            for (int j = l; j < r; j++) want = affOp(want, a[j]);
            CHECK_EQ(seg.query(l, r), want);
        }
    }
}
