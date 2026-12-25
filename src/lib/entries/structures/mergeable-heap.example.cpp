// SPDX-License-Identifier: MIT
int main() {
    MergeableHeap<int> a, b;
    auto x = a.push(4);
    a.push(9);
    auto y = b.push(7);
    b.push(1);
    a.join(b);
    cout << a.size() << ' ' << b.size() << ' ' << a.top() << '\n';  // 4 0 9
    a.modify(x, 12);
    cout << a.top() << '\n';  // 12
    a.erase(y);               // the handle from b still works
    a.pop();
    cout << a.top() << ' ' << a.size() << '\n';  // 9 2

    MergeableHeap<int, greater<int>> low;
    low.push(5), low.push(2);
    cout << low.top() << '\n';  // 2
}
