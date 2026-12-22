// SPDX-License-Identifier: MIT
int main() {
    cout << countInversions(vector<int>{3, 1, 4, 2}) << '\n';     // (3,1) (3,2) (4,2)
    cout << countInversions(vector<int>{2, 2, 1}) << '\n';        // equal elements do not count
    cout << countInversions(vector<int>{5, 4, 3, 2, 1}) << '\n';  // n(n-1)/2
}
