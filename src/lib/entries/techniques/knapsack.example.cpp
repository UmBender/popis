// SPDX-License-Identifier: MIT
int main() {
    vector<int> w{3, 4, 2};
    vector<long long> v{4, 5, 3};
    for (long long best : knapsack(w, v, 6)) cout << best << ' ';
    cout << '\n';
}
