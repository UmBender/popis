// SPDX-License-Identifier: MIT
int main() {
    PrefixSum2D<long long> s({{1, 2, 3}, {4, 5, 6}, {7, 8, 9}});
    cout << s.sum(1, 1, 3, 3) << ' ' << s.sum(0, 0, 3, 3) << ' ' << s.sum(2, 0, 2, 3) << '\n';
}
