// SPDX-License-Identifier: MIT
int main() {
    cout << discreteLog(2, 3, 5) << '\n';             // 2^3 = 8 = 3
    cout << discreteLog(2, 0, 8) << '\n';             // composite m
    cout << discreteLog(2, 3, 8) << '\n';             // never
    cout << discreteLog(7, 1, 13) << '\n';            // b = 1
    cout << discreteLog(5, 3, 1) << '\n';             // m = 1
    cout << discreteLog(3, 2, 1000000007) << '\n';
}
