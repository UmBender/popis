// SPDX-License-Identifier: MIT
int main() {
    vector<long long> a = {1, 2, 3, 4}, b = {5, 6, 7, 8};
    for (long long c : subsetConvolution(a, b)) cout << c << ' ';
    cout << '\n';
}
