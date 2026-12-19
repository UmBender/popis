#include "test.h"
#include "structures/lazy-segtree.cpp"
using ll = long long;
const ll MOD = 998244353;

// range affine (x -> b x + c) + range sum mod p, node = (sum, length)
struct Node { ll sum, len; };
struct Aff { ll b, c; };
Node sumOp(Node x, Node y) { return Node{(x.sum + y.sum) % MOD, x.len + y.len}; }
Node sumE() { return Node{0, 0}; }
Node affMap(Aff f, Node x) { return Node{(f.b * x.sum + f.c * x.len) % MOD, x.len}; }
Aff affComp(Aff f, Aff g) { return Aff{f.b * g.b % MOD, (f.b * g.c + f.c) % MOD}; }
Aff affId() { return Aff{1, 0}; }
using AffTree = LazySegtree<Node, sumOp, sumE, Aff, affMap, affComp, affId>;

// range add + range max
ll maxOp(ll x, ll y) { return max(x, y); }
ll negInf() { return LLONG_MIN; }
ll addMap(ll f, ll x) { return x == LLONG_MIN ? x : x + f; }
ll addComp(ll f, ll g) { return f + g; }
ll zero() { return 0; }
using AddMax = LazySegtree<ll, maxOp, negInf, ll, addMap, addComp, zero>;
ll top(AddMax &seg) { return seg.all(); }  // the type can be named in a signature

int main() {
    // the operations are part of the type
    static_assert(is_same_v<LazySegtree<ll, maxOp, negInf, ll, addMap, addComp, zero>, AddMax>);
    static_assert(!is_same_v<AddMax, LazySegtree<ll, maxOp, negInf, ll, addComp, addComp, zero>>);

    // declared empty, assigned later; trees of one type in a vector
    AddMax later;
    later = AddMax(vector<ll>{1, 4, 2});
    vector<AddMax> trees = {later, AddMax(2)};
    trees[0].apply(0, 2, 10);
    trees[1].set(0, 3);
    CHECK_EQ(top(trees[0]), 14LL);
    CHECK_EQ(top(trees[1]), 3LL);
    CHECK_EQ(trees[1].query(1, 2), LLONG_MIN);

    for (int it = 0; it < 150; it++) {
        int n = (int)test::rnd(1, 30);
        vector<ll> a = test::rndVec<ll>(n, 0, MOD - 1);
        vector<Node> init(n);
        for (int i = 0; i < n; i++) init[i] = {a[i], 1};
        AffTree seg(init);
        for (int q = 0; q < 150; q++) {
            int type = (int)test::rnd(0, 4);
            if (type == 0) {
                int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
                Aff f{test::rnd(0, MOD - 1), test::rnd(0, MOD - 1)};
                seg.apply(l, r, f);
                for (int i = l; i < r; i++) a[i] = (f.b * a[i] + f.c) % MOD;
            } else if (type == 1) {
                int i = (int)test::rnd(0, n - 1);
                Aff f{test::rnd(0, MOD - 1), test::rnd(0, MOD - 1)};
                seg.apply(i, f);
                a[i] = (f.b * a[i] + f.c) % MOD;
            } else if (type == 2) {
                int i = (int)test::rnd(0, n - 1);
                ll x = test::rnd(0, MOD - 1);
                seg.set(i, Node{x, 1}), a[i] = x;
            } else if (type == 3) {
                int i = (int)test::rnd(0, n - 1);
                CHECK_EQ(seg.get(i).sum, a[i]);
            } else {
                int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
                ll want = 0;
                for (int i = l; i < r; i++) want = (want + a[i]) % MOD;
                CHECK_EQ(seg.query(l, r).sum, want);
                CHECK_EQ(seg.query(l, r).len, (ll)(r - l));
            }
        }
    }

    // range add + range max, with maxRight / minLeft
    for (int it = 0; it < 150; it++) {
        int n = (int)test::rnd(1, 30);
        vector<ll> a = test::rndVec<ll>(n, -20, 20);
        AddMax seg(a);
        AddMax empty(n);
        CHECK_EQ(empty.all(), LLONG_MIN);
        for (int q = 0; q < 150; q++) {
            int type = (int)test::rnd(0, 3);
            if (type == 0) {
                int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
                ll v = test::rnd(-10, 10);
                seg.apply(l, r, v);
                for (int i = l; i < r; i++) a[i] += v;
            } else if (type == 1) {
                int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
                ll want = LLONG_MIN;
                for (int i = l; i < r; i++) want = max(want, a[i]);
                CHECK_EQ(seg.query(l, r), want);
                CHECK_EQ(seg.all(), *max_element(a.begin(), a.end()));
            } else if (type == 2) {
                int l = (int)test::rnd(0, n);
                ll bound = test::rnd(-30, 30);
                auto pred = [&](ll x) { return x <= bound; };
                int want = l;
                while (want < n && a[want] <= bound) want++;
                CHECK_EQ(seg.maxRight(l, pred), want);
            } else {
                int r = (int)test::rnd(0, n);
                ll bound = test::rnd(-30, 30);
                auto pred = [&](ll x) { return x <= bound; };
                int want = r;
                while (want > 0 && a[want - 1] <= bound) want--;
                CHECK_EQ(seg.minLeft(r, pred), want);
            }
        }
    }
}
