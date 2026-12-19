// SPDX-License-Identifier: MIT
int main() {
    Trie<> t;
    for (string w : {"casa", "caso", "ca", "casa"}) t.insert(w);
    cout << "cópias de casa: " << t.count("casa") << '\n';
    cout << "com prefixo cas: " << t.countPrefix("cas") << '\n';
    t.erase("casa");
    cout << "depois de apagar: " << t.count("casa") << ' ' << t.countPrefix("ca") << '\n';
}
