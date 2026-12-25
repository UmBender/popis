// SPDX-License-Identifier: MIT
int main() {
    SuffixMax<int, int> s;
    s.add(1, 9);
    s.add(3, 4);
    s.add(7, 2);
    s.add(5, 6);  // dominates (3, 4)
    for (int k : {0, 2, 6, 8}) {
        auto best = s.query(k);
        cout << (best ? to_string(*best) : "-") << ' ';
    }
    cout << '\n';
}
