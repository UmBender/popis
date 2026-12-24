// SPDX-License-Identifier: MIT
int main() {
    auto inv = matrixInverse<double>({{2, 1}, {1, 1}});
    for (auto &row : *inv) cout << row[0] << ' ' << row[1] << '\n';
    cout << matrixInverse<double>({{1, 2}, {2, 4}}).has_value() << '\n';
}
