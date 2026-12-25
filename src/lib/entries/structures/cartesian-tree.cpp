// SPDX-License-Identifier: MIT
// parent of every index (-1 at the root): heap by cmp, in-order traversal = the array
template <class T, class Cmp = less<T>> vector<int> cartesianTree(const vector<T> &a, Cmp cmp = Cmp()) {
    vector<int> parent(a.size(), -1), spine;  // spine: the rightmost path, root first
    for (int i = 0; i < (int)a.size(); i++) {
        int last = -1;
        while (!spine.empty() && cmp(a[i], a[spine.back()])) last = spine.back(), spine.pop_back();
        if (last != -1) parent[last] = i;
        if (!spine.empty()) parent[i] = spine.back();
        spine.push_back(i);
    }
    return parent;
}
