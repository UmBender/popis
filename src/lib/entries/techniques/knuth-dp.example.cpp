// SPDX-License-Identifier: MIT
int main() {
    // join adjacent piles: each join costs the size of the new pile
    vector<long long> a = {10, 20, 30, 40};
    vector<long long> p(a.size() + 1);
    partial_sum(a.begin(), a.end(), p.begin() + 1);
    cout << knuthDp((int)a.size(), [&](int l, int r) { return p[r] - p[l]; }) << '\n';

    // optimal search tree of 3 keys searched 3, 1 and 4 times: 4 leaves (the gaps)
    vector<long long> f = {3, 1, 4};
    vector<long long> q(f.size() + 1);
    partial_sum(f.begin(), f.end(), q.begin() + 1);
    // the leaves [l, r) hold the keys l .. r - 2
    cout << knuthDp((int)f.size() + 1, [&](int l, int r) { return q[r - 1] - q[l]; }) << '\n';
}
