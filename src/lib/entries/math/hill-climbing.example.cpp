// SPDX-License-Identifier: MIT
int main() {
    // geometric median: the point with the smallest total distance to the towns
    vector<pair<double, double>> towns = {{0, 0}, {6, 0}, {5, 5}, {0, 6}};
    auto total = [&](array<double, 2> p) {
        double sum = 0;
        for (auto [x, y] : towns) sum += hypot(p[0] - x, p[1] - y);
        return sum;
    };
    auto p = hillClimb(total, array<double, 2>{0, 0}, 8.0, 1e-7);
    cout << fixed << setprecision(3) << p[0] << ' ' << p[1] << ' ' << total(p) << '\n';
}
