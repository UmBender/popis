// SPDX-License-Identifier: MIT
// Title: Spherical distance
// Description: great-circle distance between two points of a sphere given by latitude and longitude.
// Usage:
//   // angles in radians (degrees * acos(-1.0L) / 180); latitude in [-pi/2, pi/2]
//   sphericalDistance(lat1, lon1, lat2, lon2, r)   // length of the shortest arc on the surface
// Complexity: O(1).
long double sphericalDistance(long double lat1, long double lon1, long double lat2, long double lon2, long double r) {
    auto direction = [](long double lat, long double lon) {
        return Point3<long double>{cosl(lat) * cosl(lon), cosl(lat) * sinl(lon), sinl(lat)};
    };
    auto a = direction(lat1, lon1), b = direction(lat2, lon2);
    // the angle from both its sine and its cosine keeps precision near 0 and near pi
    return r * atan2l(a.cross(b).dist(), a.dot(b));
}
