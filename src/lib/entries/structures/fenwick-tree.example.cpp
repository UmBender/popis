// SPDX-License-Identifier: MIT
int main() {
    Fenwick<long long> fw(vector<long long>{3, 1, 4, 1, 5});
    cout << fw.sum(1, 4) << '\n';
    fw.add(2, 10);
    cout << fw.sum(1, 4) << '\n';
    cout << fw.lowerBound(5) << '\n';
}
