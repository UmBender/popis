// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> triangle = {{0, 1}, {1, 2}, {2, 0}};
    cout << "triângulo: " << tutteMatchingSize(3, triangle) << '\n';
    vector<pair<int, int>> tails = {{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 2}, {4, 5}};
    cout << "triângulo com caudas: " << tutteMatchingSize(6, tails) << '\n';
}
