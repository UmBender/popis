// SPDX-License-Identifier: MIT
int main() {
    PersistentTreap<char> pt;
    auto text = [&](int t) {
        vector<char> v = pt.values(t);
        return string(v.begin(), v.end());
    };
    int v0 = pt.build({'a', 'b', 'c', 'd', 'e'});
    auto [head, tail] = pt.split(v0, 2);
    int v1 = pt.merge(tail, head);  // rotation
    int cut = pt.split(pt.split(v1, 1).second, 2).first;
    int v2 = pt.merge(v1, cut);  // copies positions [1, 3) of v1 to its end
    cout << text(v0) << ' ' << text(v1) << ' ' << text(v2) << '\n';  // old versions remain
    cout << pt.get(v2, 5) << ' ' << pt.size(pt.merge(v2, v2)) << '\n';
}
