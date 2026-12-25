// SPDX-License-Identifier: MIT
int main() {
    vector<long long> dp = boundedKnapsack({{3, 5, 2}, {4, 6, 1}}, 8);
    for (long long best : dp)
        if (best == UNREACHABLE) cout << "- ";
        else cout << best << ' ';
    cout << '\n';
    cout << *max_element(dp.begin(), dp.end()) << '\n';  // weight up to 8
}
