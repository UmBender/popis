// SPDX-License-Identifier: MIT
// Title: Implicit treap
// Description: A sequence with insert, erase, reverse and sum at any position.
// Usage:
//   Treap<long long> s(a);   // from a vector; Treap<> s; starts empty
//   s.insert(i, v);          // v becomes element i, 0 <= i <= size()
//   s.erase(i);              // 0 <= i < size()
//   s.reverse(l, r);         // reverses [l, r)
//   s.sum(l, r)              // sum of [l, r); T{} when empty
//   s.size();  s.values()    // the whole sequence as a vector
//   The sum must be commutative: a reversal does not recompute it.
// Complexity: O(log n) expected per operation, O(n log n) to build, O(n) for values().
// Verify: https://judge.yosupo.jp/problem/range_reverse_range_sum
template <class T = long long> struct Treap {
    struct Node {
        T val{}, total{};
        uint64_t pri = 0;
        int l = 0, r = 0, count = 0;
        bool flip = false;  // the subtree below is still to be mirrored
    };
    vector<Node> t{Node{}};  // t[0] is the empty tree
    vector<int> unused;      // erased nodes, reused by insert
    mt19937_64 rng{0x5EED};
    int root = 0;
    Treap(const vector<T> &a = {}) {
        for (const T &v : a) root = merge(root, make(v));
    }
    int make(T v) {
        Node node{v, v, rng(), 0, 0, 1, false};
        if (unused.empty()) {
            t.push_back(node);
            return (int)t.size() - 1;
        }
        int x = unused.back();
        unused.pop_back();
        t[x] = node;
        return x;
    }
    void push(int x) {
        if (!t[x].flip) return;
        swap(t[x].l, t[x].r);
        t[t[x].l].flip ^= true, t[t[x].r].flip ^= true;
        t[x].flip = false;
    }
    void pull(int x) {
        const Node &a = t[t[x].l], &b = t[t[x].r];
        t[x].count = a.count + 1 + b.count;
        t[x].total = a.total + t[x].val + b.total;
    }
    // a gets the first k elements of x, b the rest
    void split(int x, int k, int &a, int &b) {
        if (!x) {
            a = b = 0;
            return;
        }
        push(x);
        int before = t[t[x].l].count;
        if (k <= before) split(t[x].l, k, a, t[x].l), b = x;
        else split(t[x].r, k - before - 1, t[x].r, b), a = x;
        pull(x);
    }
    int merge(int a, int b) {
        if (!a || !b) return a + b;
        if (t[a].pri > t[b].pri) {
            push(a);
            t[a].r = merge(t[a].r, b);
            pull(a);
            return a;
        }
        push(b);
        t[b].l = merge(a, t[b].l);
        pull(b);
        return b;
    }
    void insert(int i, T v) {
        int a, b;
        split(root, i, a, b);
        int x = make(v);
        root = merge(merge(a, x), b);
    }
    void erase(int i) {
        int a, b, x, c;
        split(root, i, a, b);
        split(b, 1, x, c);
        unused.push_back(x);
        root = merge(a, c);
    }
    // the tree cut into before l, [l, r) and from r on
    array<int, 3> cut(int l, int r) {
        int a, b, m, c;
        split(root, l, a, b);
        split(b, r - l, m, c);
        return {a, m, c};
    }
    void reverse(int l, int r) {
        auto [a, m, c] = cut(l, r);
        t[m].flip ^= true;
        root = merge(a, merge(m, c));
    }
    T sum(int l, int r) {
        auto [a, m, c] = cut(l, r);
        T res = t[m].total;
        root = merge(a, merge(m, c));
        return res;
    }
    int size() const { return t[root].count; }
    void walk(int x, vector<T> &out) {
        if (!x) return;
        push(x);
        walk(t[x].l, out);
        out.push_back(t[x].val);
        walk(t[x].r, out);
    }
    vector<T> values() {
        vector<T> out;
        walk(root, out);
        return out;
    }
};
