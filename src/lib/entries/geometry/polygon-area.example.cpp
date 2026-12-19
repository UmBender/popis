// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> p{{1, 1}, {5, 1}, {3, 4}};
    long long a2 = polyArea2(p);
    cout << a2 << ' ' << abs(a2) / 2.0 << '\n';
    reverse(p.begin(), p.end());
    cout << polyArea2(p) << '\n';  // clockwise: negative
}
