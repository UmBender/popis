// SPDX-License-Identifier: MIT
int main() {
    vector<int> a{3, 1, 4, 1, 5, 9, 2, 6};
    MergeSortTree<int> mst(a);
    cout << mst.countLess(0, 4, 3) << '\n';      // 1 1
    cout << mst.countRange(2, 8, 2, 6) << '\n';  // 4 5 2
    int l = 1, r = 6, x = 3;
    cout << (r - l) - mst.countLess(l, r, x + 1) << '\n';  // greater than 3: 4 5 9
    cout << mst.kthSmallest(2, 8, 1) << ' ' << mst.kthLargest(2, 8, 0) << '\n';  // 1 2 4 5 6 9
}
