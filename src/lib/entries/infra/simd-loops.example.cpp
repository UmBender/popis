// SPDX-License-Identifier: MIT
int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cout << simdSum(a.data(), n) << ' ' << simdMax(a.data(), n) << '\n';
}
