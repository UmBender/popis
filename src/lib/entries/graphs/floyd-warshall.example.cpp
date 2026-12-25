// SPDX-License-Identifier: MIT
int main() {
    vector<vector<long long>> d(6, vector<long long>(6, FW_INF));
    d[0][1] = 4, d[0][2] = 1, d[2][1] = -2, d[1][3] = 3;
    d[3][4] = 2, d[4][5] = -4, d[5][3] = -1; // 3 -> 4 -> 5 -> 3 is negative
    AllPairs r = floydWarshall(d);
    cout << "dist(0, 1) = " << r.dist[0][1] << ", caminho";
    for (int v : r.path(0, 1)) cout << ' ' << v;
    cout << '\n';
    cout << "0 até 3: " << (r.dist[0][3] == FW_NEG_INF ? "sem mínimo" : "finita") << '\n';
    cout << "1 até 0: " << (r.dist[1][0] == FW_INF ? "inalcançável" : "finita") << '\n';
}
