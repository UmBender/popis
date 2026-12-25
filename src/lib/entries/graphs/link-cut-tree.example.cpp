// SPDX-License-Identifier: MIT
string join(string a, string b) { return a + b; }
string none() { return ""; }

int main() {
    LinkCutTree<string, join, none> t(4);
    for (int u = 0; u < 4; u++) t.set(u, string(1, "abcd"[u]));
    t.link(0, 1), t.link(1, 2), t.link(1, 3);
    cout << t.query(2, 3) << ' ' << t.query(3, 2) << '\n';
    t.cut(1, 2);
    cout << "0 e 2 ligados: " << (t.connected(0, 2) ? "sim" : "não") << '\n';
    t.link(2, 3);
    cout << t.query(0, 2) << '\n';
}
