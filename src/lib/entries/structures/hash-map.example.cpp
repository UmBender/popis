// SPDX-License-Identifier: MIT
int main() {
    HashMap<long long, int> freq;
    for (long long x : {7LL, -3LL, 7LL, 1LL << 40, 7LL}) freq[x]++;
    cout << freq.size() << ' ' << freq[7] << '\n';  // 3 3
    freq.erase(-3);
    cout << (freq.find(-3) == freq.end()) << ' ' << freq.size() << '\n';  // 1 2

    HashMap<pair<int, int>, int> seen;
    seen[{1, 2}] = 5, seen[{2, 1}] = 9;
    cout << seen.find({1, 2})->second << ' ' << seen.find({2, 1})->second << '\n';  // 5 9
}
