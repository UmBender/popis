// SPDX-License-Identifier: MIT
int main() {
    vector<long long> a = {2, 1, 3, 1, 2};
    int n = (int)a.size();
    vector<long long> p(n + 1);  // prefix sums
    partial_sum(a.begin(), a.end(), p.begin() + 1);
    auto cost = [&](int l, int r) { return (p[r] - p[l]) * (p[r] - p[l]); };  // piece [l, r)
    for (int k = 1; k <= 3; k++) cout << dncDp(n, k, cost) << '\n';
}
