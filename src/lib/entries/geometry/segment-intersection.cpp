// SPDX-License-Identifier: MIT
// Title: Segment intersection
// Description: Whether two closed segments meet, and where: nothing, a point or a shared stretch.
// Usage:
//   bool hit = segmentsIntersect(a, b, c, d);   // segments ab and cd, ends included
//   auto r = segmentIntersection(a, b, c, d);   // vector<Point<double>> of size 0, 1 or 2
//   size 2: the two ends of the common stretch of collinear segments, smallest first
//   a == b or c == d is allowed (a segment that is a single point)
//   onSegment(a, b, p): whether p lies on the closed segment ab
//   integer T: the test is exact for |coordinates| <= 1e9; floating T uses sgn's EPS
// Complexity: O(1).
// Requires: geometry/point
template <class T> bool onSegment(Point<T> a, Point<T> b, Point<T> p) {
    return sgn(p.cross(a, b)) == 0 && sgn((a - p).dot(b - p)) <= 0;
}

template <class T> bool segmentsIntersect(Point<T> a, Point<T> b, Point<T> c, Point<T> d) {
    // proper crossing: each segment has its ends strictly on opposite sides of the other
    if (sgn(a.cross(b, c)) * sgn(a.cross(b, d)) < 0 && sgn(c.cross(d, a)) * sgn(c.cross(d, b)) < 0)
        return true;
    // every other way of meeting puts some end on the other segment
    return onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b);
}

template <class T> vector<Point<double>> segmentIntersection(Point<T> a, Point<T> b, Point<T> c, Point<T> d) {
    if (!segmentsIntersect(a, b, c, d)) return {};
    vector<Point<double>> res;
    auto keep = [&](Point<T> p, Point<T> u, Point<T> v) {
        if (onSegment(u, v, p)) res.push_back(Point<double>(p));
    };
    keep(a, c, d), keep(b, c, d), keep(c, a, b), keep(d, a, b);
    if (res.empty()) {
        // proper crossing: a and b are at signed distances proportional to s and t from line cd
        double s = double(c.cross(d, a)), t = double(c.cross(d, b));
        Point<double> u(a), v(b);
        return {u + (v - u) * (s / (s - t))};
    }
    sort(res.begin(), res.end());
    res.erase(unique(res.begin(), res.end()), res.end());
    return res;
}
