// SPDX-License-Identifier: MIT
int main() {
    vector<tuple<int, int, long long>> edges = {
        {0, 1, 4}, {1, 4, 1}, {4, 0, 4}, {1, 2, 1}, {2, 3, 2}, {3, 1, 2}};
    auto best = minMeanCycle(5, edges);
    cout << "menor média: " << best->first << '/' << best->second << '\n';
    edges = {{0, 1, -3}, {1, 2, -3}};
    cout << "sem ciclo: " << (minMeanCycle(3, edges) ? "não" : "sim") << '\n';
}
