// SPDX-License-Identifier: MIT
int main() {
    vector<int> a = {1, 2, 1, 3, 2, 2, 4};
    vector<pair<int, int>> qs = {{0, 3}, {2, 6}, {0, 7}, {4, 6}};  // [l, r)
    vector<int> cnt(5), ans(qs.size());                            // values are at most 4
    int distinct = 0;
    mo(
        qs, (int)a.size(), [&](int i) { distinct += cnt[a[i]]++ == 0; },
        [&](int i) { distinct -= --cnt[a[i]] == 0; }, [&](int qi) { ans[qi] = distinct; });
    for (int x : ans) cout << x << '\n';  // in the order of qs
}
