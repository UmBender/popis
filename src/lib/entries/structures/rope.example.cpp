// SPDX-License-Identifier: MIT
int main() {
    Rope<int> r;
    for (int i = 0; i < 6; i++) r.push_back(i);  // 0 1 2 3 4 5
    Rope<int> old = r;
    Rope<int> cut = r.substr(1, 3);  // 1 2 3
    r.erase(1, 3);                   // 0 4 5
    r.insert(r.size(), cut);         // 0 4 5 1 2 3
    r.insert(0, 9);
    for (size_t i = 0; i < r.size(); i++) cout << r.at(i) << ' ';
    cout << '\n';
    cout << (old + cut).size() << ' ' << old.at(1) << '\n';  // 9 1
}
