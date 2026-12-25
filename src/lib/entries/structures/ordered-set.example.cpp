// SPDX-License-Identifier: MIT
int main() {
    OrderedSet<pair<int, int>> s;
    int id = 0;
    for (int v : {30, 10, 20, 10}) s.insert({v, id++});
    cout << s.order_of_key({20, -1}) << '\n';     // 2 values below 20
    cout << s.find_by_order(2)->first << '\n';    // 20
    cout << (s.find_by_order(4) == s.end()) << '\n';  // 1

    OrderedMap<int, string> m;
    m[5] = "e", m[2] = "b", m[9] = "i";
    cout << m.order_of_key(9) << ' ' << m.find_by_order(1)->second << '\n';  // 2 e
}
