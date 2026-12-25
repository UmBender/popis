// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> ps{{-1, 0}, {0, 1}, {2, 2}, {0, 0}, {1, 0}, {1, 1}, {0, -1}, {-1, -1}};
    angleSort(ps);
    for (P p : ps) cout << '(' << p << ") ";
    cout << '\n';
}
