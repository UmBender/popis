// SPDX-License-Identifier: MIT
int main() {
    FunctionalGraph g({1, 2, 3, 1, 3, 5});
    cout << "ciclos: " << g.cycles.size() << '\n';
    for (auto &c : g.cycles) {
        for (int v : c) cout << v << ' ';
        cout << '\n';
    }
    cout << "0: cauda " << g.dist[0] << ", entra em " << g.cycles[g.cyc[0]][g.pos[0]] << '\n';
    cout << "f^2(4) = " << g.jump(4, 2) << '\n';
    cout << "f^(10^18)(0) = " << g.jump(0, 1000000000000000000LL) << '\n';
}
