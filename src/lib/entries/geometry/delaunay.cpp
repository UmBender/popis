// SPDX-License-Identifier: MIT
// Title: Delaunay triangulation
// Description: Delaunay triangulation of distinct integer points by divide and conquer on half-edges.
// Usage:
//   auto triangles = delaunay(ps);   // counterclockwise index triples, in any order
//   auto edges = delaunayEdges(ps);  // each edge once as (u, v), u < v; also for collinear points
//   // the points must be distinct, with |x|, |y| <= 5e8
// Complexity: O(n log n).
// Requires: geometry/point
struct DelaunayMesh {
    // half-edges e and e ^ 1 are the two directions of one edge; nxt and prv turn
    // counterclockwise and clockwise around the origin of the half-edge
    vector<Point<long long>> p; // sorted by (x, y)
    vector<int> id, from, nxt, prv, spare;

    template <class T> DelaunayMesh(const vector<Point<T>> &ps) : id(ps.size()) {
        iota(id.begin(), id.end(), 0);
        sort(id.begin(), id.end(), [&](int a, int b) { return ps[a] < ps[b]; });
        for (int i : id) p.push_back(Point<long long>(ps[i]));
        if (p.size() > 1) build(0, (int)p.size());
    }

    int to(int e) const { return from[e ^ 1]; }
    int lnext(int e) const { return prv[e ^ 1]; } // next edge of the face on the left of e
    long long turn(int a, int b, int c) const { return p[a].cross(p[b], p[c]); }
    bool leftOf(int v, int e) const { return turn(v, from[e], to(e)) > 0; }
    bool rightOf(int v, int e) const { return turn(v, to(e), from[e]) > 0; }

    // is d strictly inside the circle through a, b, c, given counterclockwise?
    bool inCircle(int a, int b, int c, int d) const {
        Point<long long> u = p[a] - p[d], v = p[b] - p[d], w = p[c] - p[d];
        return (__int128)u.dist2() * v.cross(w) + (__int128)v.dist2() * w.cross(u) +
                   (__int128)w.dist2() * u.cross(v) >
               0;
    }

    int makeEdge(int a, int b) {
        int e = (int)from.size();
        if (spare.empty()) {
            from.resize(e + 2), nxt.resize(e + 2), prv.resize(e + 2);
        } else {
            e = spare.back();
            spare.pop_back();
        }
        from[e] = a, from[e + 1] = b;
        nxt[e] = prv[e] = e;
        nxt[e + 1] = prv[e + 1] = e + 1;
        return e;
    }
    // joins the rings around the origins of a and b, or splits their common ring
    void splice(int a, int b) {
        swap(nxt[a], nxt[b]);
        prv[nxt[a]] = a, prv[nxt[b]] = b;
    }
    // new edge from the end of a to the origin of b, with the same face on its left
    int connect(int a, int b) {
        int e = makeEdge(to(a), from[b]);
        splice(e, lnext(a));
        splice(e ^ 1, b);
        return e;
    }
    void erase(int e) {
        splice(e, prv[e]);
        splice(e ^ 1, prv[e ^ 1]);
        from[e] = from[e ^ 1] = -1;
        spare.push_back(e & ~1);
    }

    // triangulates p[l, r); returns the counterclockwise hull edge leaving the leftmost
    // point and the clockwise hull edge leaving the rightmost one
    pair<int, int> build(int l, int r) {
        if (r - l == 2) {
            int a = makeEdge(l, l + 1);
            return {a, a ^ 1};
        }
        if (r - l == 3) {
            int a = makeEdge(l, l + 1), b = makeEdge(l + 1, l + 2);
            splice(a ^ 1, b);
            long long side = turn(l, l + 1, l + 2);
            if (side == 0) return {a, b ^ 1};
            int c = connect(b, a);
            if (side > 0) return {a, b ^ 1};
            return {c ^ 1, c};
        }
        int m = (l + r) / 2;
        auto [ldo, ldi] = build(l, m);
        auto [rdi, rdo] = build(m, r);
        // walk down to the lower common tangent of the two halves
        while (true) {
            if (leftOf(from[rdi], ldi)) ldi = lnext(ldi);
            else if (rightOf(from[ldi], rdi)) rdi = nxt[rdi ^ 1];
            else break;
        }
        int base = connect(rdi ^ 1, ldi);
        if (from[ldi] == from[ldo]) ldo = base ^ 1;
        if (from[rdi] == from[rdo]) rdo = base;
        // zip the halves: base goes from the right one to the left one and moves up
        while (true) {
            auto above = [&](int e) { return rightOf(to(e), base); };
            int lc = nxt[base ^ 1], rc = prv[base];
            // drop the edges whose circle through base holds the next candidate
            if (above(lc))
                while (inCircle(to(base), from[base], to(lc), to(nxt[lc]))) {
                    int next = nxt[lc];
                    erase(lc);
                    lc = next;
                }
            if (above(rc))
                while (inCircle(to(base), from[base], to(rc), to(prv[rc]))) {
                    int next = prv[rc];
                    erase(rc);
                    rc = next;
                }
            if (!above(lc) && !above(rc)) break;
            if (!above(lc) || (above(rc) && inCircle(to(lc), from[lc], from[rc], to(rc))))
                base = connect(rc, base ^ 1);
            else base = connect(base ^ 1, lc ^ 1);
        }
        return {ldo, rdo};
    }
};

template <class T>
vector<array<int, 3>> delaunay(const vector<Point<T>> &ps) {
    DelaunayMesh mesh(ps);
    vector<array<int, 3>> triangles;
    for (int a = 0; a < (int)mesh.from.size(); a++) {
        if (mesh.from[a] < 0) continue;
        int b = mesh.lnext(a), c = mesh.lnext(b);
        // once per face, from its smallest half-edge; the outer face turns clockwise
        if (a < b && a < c && mesh.lnext(c) == a &&
            mesh.turn(mesh.from[a], mesh.from[b], mesh.from[c]) > 0)
            triangles.push_back(
                {mesh.id[mesh.from[a]], mesh.id[mesh.from[b]], mesh.id[mesh.from[c]]});
    }
    return triangles;
}

template <class T>
vector<pair<int, int>> delaunayEdges(const vector<Point<T>> &ps) {
    DelaunayMesh mesh(ps);
    vector<pair<int, int>> edges;
    for (int e = 0; e < (int)mesh.from.size(); e += 2)
        if (mesh.from[e] >= 0) edges.push_back(minmax(mesh.id[mesh.from[e]], mesh.id[mesh.to(e)]));
    return edges;
}
