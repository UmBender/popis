// SPDX-License-Identifier: MIT
int main() {
    // painted stretches of a fence
    IntervalSet<> s;
    s.add(1, 4);
    s.add(6, 9);
    s.add(4, 5);
    s.remove(2, 3);
    cout << s.total() << ' ' << s.contains(2) << s.contains(3) << '\n';
    for (auto [l, r] : s.intervals()) cout << '[' << l << ',' << r << ')';
    cout << '\n';
}
