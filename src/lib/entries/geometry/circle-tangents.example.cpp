// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    auto show = [](P c1, double r1, P c2, double r2, bool inner) {
        auto ts = circleTangents(c1, r1, c2, r2, inner);
        cout << (inner ? "inner " : "outer ") << ts.size();
        for (auto [p, q] : ts) cout << " (" << p << ")-(" << q << ')';
        cout << '\n';
    };
    cout << fixed << setprecision(3);
    show({0, 0}, 3, {10, 0}, 3, false);
    show({0, 0}, 3, {10, 0}, 3, true);
    show({0, 0}, 3, {5, 0}, 2, true);   // touching circles
    show({0, 0}, 3, {5, 0}, 0, false);  // from a point
}
