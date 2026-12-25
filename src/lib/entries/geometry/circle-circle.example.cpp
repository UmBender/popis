// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    P o{0, 0};
    vector<pair<P, double>> others{
        {P{6, 0}, 5},   // two points
        {P{10, 0}, 5},  // touch from outside
        {P{2, 0}, 3},   // touch from inside
        {P{1, 0}, 1},   // one inside the other
        {P{20, 0}, 5},  // apart
    };
    cout << fixed << setprecision(3);
    for (auto [c, r] : others) {
        auto ps = circleCircle(o, 5, c, r);
        cout << ps.size();
        for (auto p : ps) cout << " (" << p << ')';
        cout << " area " << circleOverlapArea(o, 5, c, r) << '\n';
    }
}
