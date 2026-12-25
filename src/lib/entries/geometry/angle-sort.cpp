// SPDX-License-Identifier: MIT
// Title: Sort by polar angle
// Description: Orders integer vectors by angle in (-pi, pi] without floating point.
// Usage:
//   angleSort(ps);                  // stable: vectors of the same direction keep their order
//   bool lt = angleLess(a, b);      // the comparator: is the angle of a smaller than that of b
//   the zero vector counts as angle 0 and comes right before the vectors of angle 0
//   around a centre o, sort p - o;  integer T, exact for |coordinates| <= 1e9
// Complexity: O(n log n).
// Requires: geometry/point
template <class T> int angleClass(Point<T> p) {
    // 0: below the x axis;  1: zero;  2: angle in [0, pi);  3: angle pi
    if (p.y != 0) return p.y < 0 ? 0 : 2;
    return p.x == 0 ? 1 : p.x > 0 ? 2 : 3;
}

template <class T> bool angleLess(Point<T> a, Point<T> b) {
    int ca = angleClass(a), cb = angleClass(b);
    // inside a class the angles differ by less than pi, so the cross product orders them
    return ca != cb ? ca < cb : a.cross(b) > 0;
}

template <class T> void angleSort(vector<Point<T>> &ps) {
    stable_sort(ps.begin(), ps.end(), angleLess<T>);
}
