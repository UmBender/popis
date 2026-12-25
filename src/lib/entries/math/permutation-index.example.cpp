// SPDX-License-Identifier: MIT
int main() {
    cout << permutationIndex({2, 0, 1}) << '\n';
    for (int x : permutationAt(5, 100)) cout << x << ' ';
    cout << '\n';
    cout << permutationIndex(permutationAt(20, 1234567890123456789LL)) << '\n';
}
