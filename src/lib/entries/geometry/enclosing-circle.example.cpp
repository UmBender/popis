// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<vector<P>> sets{
        {{0, 0}, {6, 0}, {3, 1}, {2, -1}},  // two points define the circle
        {{0, 0}, {4, 0}, {2, 4}, {2, 1}},   // three points define it
        {{5, 5}, {5, 5}},                   // one repeated point
        {},                                 // no points
    };
    cout << fixed << setprecision(3);
    for (auto &ps : sets) {
        auto [o, r] = enclosingCircle(ps);
        if (r < 0) cout << "empty\n";
        else cout << o << ' ' << r << '\n';
    }
}
