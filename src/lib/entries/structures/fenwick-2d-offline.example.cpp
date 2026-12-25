// SPDX-License-Identifier: MIT
int main() {
    vector<pair<long long, long long>> pts = {{1, 10}, {5, 2}, {5, 7}, {1000000000, 4}};
    OfflineFenwick2D<long long> f(pts);
    for (auto [x, y] : pts) f.add(x, y, 1);
    f.add(5, 7, 10);
    cout << f.sum(6, 8) << ' ' << f.sum(2, 0, 1000000001, 5) << '\n';
}
