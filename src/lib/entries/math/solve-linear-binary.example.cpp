// SPDX-License-Identifier: MIT
int main() {
    // 3 lamps in a row: switch j toggles lamp j and its neighbors; turn on 1 0 1
    vector<bitset<3>> a = {0b011, 0b111, 0b110};
    auto s = solveLinearBinary(a, {1, 0, 1}, 3);
    cout << s.ok << ' ' << s.rank << ' ' << s.basis.size() << '\n';
    for (int j = 0; j < 3; j++) cout << s.x[j] << ' ';
    cout << '\n';
}
