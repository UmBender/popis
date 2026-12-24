// SPDX-License-Identifier: MIT
int main() {
    vector<array<long long, 3>> ps = {{1, 1, 1}, {2, 3, 2}, {2, 2, 2}, {3, 4, 3}, {4, 2, 5}};
    vector<long long> w = {1, 5, 1, 1, 3};
    long long total = 0;
    for (int i : lis3d(ps, w)) {
        cout << i << ' ';
        total += w[i];
    }
    cout << '\n' << total << '\n';
    // no positive weight: the empty chain wins
    cout << lis3d(ps, vector<long long>(ps.size(), -1)).size() << '\n';
}
