// SPDX-License-Identifier: MIT
int main() {
    auto print = [](const vector<long long>& v) {
        for (long long x : v) cout << x << ' ';
        cout << '\n';
    };
    vector<long long> a = {1, 2, 3, 4};
    subsetSum(a);
    print(a);
    subsetSum(a, true);
    supersetSum(a);
    print(a);
    print(orConv({1, 2}, {3, 4}));
    print(andConv({1, 2}, {3, 4}));
}
