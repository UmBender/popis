// SPDX-License-Identifier: MIT
// Title: DSU with potentials
// Description: Union-find that keeps the difference between each element and its root (sum or XOR).
// Usage:
//   PotentialDsu<> dsu(n);          // PotentialDsu<true> dsu(n) for XOR differences
//   dsu.unite(u, v, w)   imposes a[v] - a[u] = w; false, changing nothing, if it contradicts
//   dsu.diff(u, v)       optional a[v] - a[u]; empty if u and v are not connected
// Complexity: O(log n) amortized per operation.
// Verify: https://judge.yosupo.jp/problem/unionfind_with_potential
template <bool XOR = false> struct PotentialDsu {
    vector<int> p;        // p[x] < 0: x is a root and -p[x] is the size
    vector<long long> d;  // a[x] - a[p[x]], or a[x] ^ a[p[x]]; 0 at a root
    PotentialDsu(int n = 0) : p(n, -1), d(n, 0) {}
    static long long add(long long x, long long y) { return XOR ? x ^ y : x + y; }
    static long long sub(long long x, long long y) { return XOR ? x ^ y : x - y; }
    int find(int x) {
        if (p[x] < 0) return x;
        int r = find(p[x]);
        if (p[x] != r) d[x] = add(d[x], d[p[x]]), p[x] = r;
        return r;
    }
    bool unite(int u, int v, long long w) {
        int a = find(u), b = find(v);
        if (a == b) return sub(d[v], d[u]) == w;
        long long delta = sub(add(w, d[u]), d[v]);  // a[b] - a[a]
        if (p[a] > p[b]) swap(a, b), delta = sub(0, delta);
        p[a] += p[b], p[b] = a, d[b] = delta;
        return true;
    }
    optional<long long> diff(int u, int v) {
        if (find(u) != find(v)) return nullopt;
        return sub(d[v], d[u]);
    }
};
