// SPDX-License-Identifier: MIT
int main() {
    const long double rad = acos(-1.0L) / 180, earth = 6371;
    cout << fixed << setprecision(3);
    // a quarter of the equator, then pole to pole
    cout << sphericalDistance(0, 0, 0, 90 * rad, earth) << '\n';
    cout << sphericalDistance(90 * rad, 0, -90 * rad, 0, earth) << '\n';
    // same parallel, opposite meridians: the short way goes over the pole
    cout << sphericalDistance(60 * rad, 0, 60 * rad, 180 * rad, earth) << '\n';
}
