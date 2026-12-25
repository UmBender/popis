// SPDX-License-Identifier: MIT
int main() {
    XorTrie<3> t;
    for (int x : {2, 3, 5}) t.insert(x);
    cout << t.minXor(4) << ' ' << t.maxXor(4) << ' ' << t.kth(4, 1) << ' ' << t.countLess(4, 7) << '\n';
    cout << t.erase(5) << ' ' << t.erase(5) << ' ' << t.size() << '\n';
}
