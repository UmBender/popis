// SPDX-License-Identifier: MIT
int main() {
    Treap<> s(vector<long long>{1, 2, 3, 4, 5});
    s.reverse(1, 4);  // 1 4 3 2 5
    s.insert(0, 9);   // 9 1 4 3 2 5
    s.erase(3);       // 9 1 4 2 5
    cout << s.sum(1, 4) << '\n';
    for (long long v : s.values()) cout << v << ' ';
    cout << '\n';
}
