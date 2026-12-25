// SPDX-License-Identifier: MIT
// Title: Link-cut tree
// Description: Dynamic forest with link, cut and the monoid product of a path.
// Usage:
//   LinkCutTree<T, op, e> t(n);   // op associative, not necessarily commutative; e() its identity
//   t.set(u, x);                  // value of vertex u (starts as e())
//   t.link(u, v), t.cut(u, v)     // false, and nothing changes, if already connected / no such edge
//   t.connected(u, v)
//   t.query(u, v)                 // product of the path from u to v, both included; e() if none
// Complexity: O(log n) amortized per call.
template <class T, T (*op)(T, T), T (*e)()>
struct LinkCutTree {
    // splay trees hold preferred paths, ordered by depth; node 0 is null, vertex u is node u + 1
    struct Node {
        int ch[2] = {0, 0}, par = 0;
        bool rev = false;
        T val = e(), sum = e(), mus = e();  // mus: the product in the reverse order
    };
    vector<Node> t;
    LinkCutTree(int n) : t(n + 1) {}

    bool isRoot(int x) const {
        int p = t[x].par;
        return p == 0 || (t[p].ch[0] != x && t[p].ch[1] != x);
    }
    void flip(int x) {
        if (x == 0) return;
        swap(t[x].ch[0], t[x].ch[1]), swap(t[x].sum, t[x].mus);
        t[x].rev = !t[x].rev;
    }
    void push(int x) {
        if (t[x].rev) flip(t[x].ch[0]), flip(t[x].ch[1]), t[x].rev = false;
    }
    void pull(int x) {
        int l = t[x].ch[0], r = t[x].ch[1];
        t[x].sum = op(op(t[l].sum, t[x].val), t[r].sum);
        t[x].mus = op(op(t[r].mus, t[x].val), t[l].mus);
    }
    void rotate(int x) {
        int p = t[x].par, g = t[p].par, d = t[p].ch[1] == x, b = t[x].ch[!d];
        if (!isRoot(p)) t[g].ch[t[g].ch[1] == p] = x;
        t[x].par = g, t[p].ch[d] = b, t[x].ch[!d] = p, t[p].par = x;
        if (b != 0) t[b].par = p;
        pull(p);
    }
    void splay(int x) {
        while (!isRoot(x)) {
            int p = t[x].par, g = t[p].par;
            bool top = isRoot(p);
            if (!top) push(g);
            push(p), push(x);
            if (!top) rotate((t[g].ch[0] == p) == (t[p].ch[0] == x) ? p : x);
            rotate(x);
        }
        push(x), pull(x);
    }
    // makes the path from the tree's root to x preferred, with x at the top of its splay tree
    void access(int x) {
        for (int y = x, below = 0; y != 0; below = y, y = t[y].par) splay(y), t[y].ch[1] = below, pull(y);
        splay(x);
    }
    void makeRoot(int x) { access(x), flip(x); }

    bool connected(int u, int v) {
        if (u == v) return true;
        makeRoot(u + 1), access(v + 1);
        return t[u + 1].par != 0;
    }
    bool link(int u, int v) {
        if (connected(u, v)) return false;
        makeRoot(u + 1);
        t[u + 1].par = v + 1;
        return true;
    }
    bool cut(int u, int v) {
        makeRoot(u + 1), access(v + 1);
        int a = u + 1, b = v + 1;
        // the edge exists only if the path u..v is exactly these two vertices
        if (t[b].ch[0] != a || t[a].ch[0] != 0 || t[a].ch[1] != 0) return false;
        t[b].ch[0] = 0, t[a].par = 0;
        pull(b);
        return true;
    }
    void set(int u, const T &x) {
        access(u + 1);
        t[u + 1].val = x;
        pull(u + 1);
    }
    T query(int u, int v) {
        if (!connected(u, v)) return e();
        makeRoot(u + 1), access(v + 1);
        return t[v + 1].sum;
    }
};
