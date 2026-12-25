// SPDX-License-Identifier: MIT
// Title: Persistent treap (sequence)
// Description: Sequence with split and merge where every version stays: each operation returns new roots.
// Usage:
//   PersistentTreap<char> pt;           // a version is an int (the root); 0 is the empty sequence
//   int t = pt.build(a)                 // O(n)
//   auto [x, y] = pt.split(t, k)        // x = first k elements, y = the rest
//   int u = pt.merge(x, y)              // x followed by y; x and y may be the same version
//   pt.get(u, i)   pt.size(u)   pt.values(u)
// Complexity: O(log n) expected time and new nodes per split and per merge, O(log n) get, O(n) values.
// Verify: https://judge.yosupo.jp/problem/persistent_queue
template <class T> struct PersistentTreap {
    struct Node {
        T value;
        int left, right, count;
    };
    vector<Node> node{{T(), 0, 0, 0}};  // node 0 is the empty tree; nodes never change
    mt19937_64 rng{12345};
    int make(T value, int left, int right) {
        node.push_back({value, left, right, node[left].count + node[right].count + 1});
        return (int)node.size() - 1;
    }
    int size(int t) const { return node[t].count; }
    int build(const vector<T> &a) { return build(a, 0, (int)a.size()); }
    int build(const vector<T> &a, int l, int r) {
        if (l >= r) return 0;
        int m = (l + r) / 2, left = build(a, l, m), right = build(a, m + 1, r);
        return make(a[m], left, right);
    }
    pair<int, int> split(int t, int k) {
        if (!t) return {0, 0};
        Node cur = node[t];  // a copy: make() may reallocate
        int before = size(cur.left);
        if (k <= before) {
            auto [x, y] = split(cur.left, k);
            return {x, make(cur.value, y, cur.right)};
        }
        auto [x, y] = split(cur.right, k - before - 1);
        return {make(cur.value, cur.left, x), y};
    }
    int merge(int a, int b) {
        if (!a || !b) return a ? a : b;
        // the root comes from a with probability size(a) / total, so no priority is stored
        if (rng() % (size(a) + size(b)) < (unsigned)size(a)) {
            Node cur = node[a];
            int right = merge(cur.right, b);
            return make(cur.value, cur.left, right);
        }
        Node cur = node[b];
        int left = merge(a, cur.left);
        return make(cur.value, left, cur.right);
    }
    T get(int t, int i) const {
        while (true) {
            int before = size(node[t].left);
            if (i == before) return node[t].value;
            if (i < before) t = node[t].left;
            else i -= before + 1, t = node[t].right;
        }
    }
    vector<T> values(int t) const {
        vector<T> out;
        out.reserve(size(t));
        auto visit = [&](auto &&self, int u) -> void {
            if (!u) return;
            self(self, node[u].left);
            out.push_back(node[u].value);
            self(self, node[u].right);
        };
        visit(visit, t);
        return out;
    }
};
