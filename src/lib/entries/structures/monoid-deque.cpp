// SPDX-License-Identifier: MIT
// Title: Monoid deque
// Description: Deque that keeps the product of its elements under an associative operation.
// Usage:
//   MonoidDeque<T, op, e> q;   // T op(T, T) associative, T e() its identity
//   q.pushBack(x);  q.pushFront(x);  q.popBack();  q.popFront()
//   q.query()                  op of the elements from front to back; e() if empty
//   q.size()
// Complexity: O(1) amortized per operation, counted in calls to op.
template <class T, T (*op)(T, T), T (*e)()> struct MonoidDeque {
    // two stacks of (element, product from the middle up to it); the tops are the ends
    vector<pair<T, T>> front, back;
    static T top(const vector<pair<T, T>> &s) { return s.empty() ? e() : s.back().second; }
    void pushBack(const T &x) { back.push_back({x, op(top(back), x)}); }
    void pushFront(const T &x) { front.push_back({x, op(x, top(front))}); }
    // the first k elements go to the front stack, the rest to the back one
    void rebalance(int k) {
        vector<T> all;
        for (int i = (int)front.size() - 1; i >= 0; i--) all.push_back(front[i].first);
        for (auto &item : back) all.push_back(item.first);
        front.clear(), back.clear();
        for (int i = k - 1; i >= 0; i--) pushFront(all[i]);
        for (int i = k; i < (int)all.size(); i++) pushBack(all[i]);
    }
    void popBack() {
        if (back.empty()) rebalance(size() / 2);
        back.pop_back();
    }
    void popFront() {
        if (front.empty()) rebalance((size() + 1) / 2);
        front.pop_back();
    }
    T query() const { return op(top(front), top(back)); }
    int size() const { return (int)(front.size() + back.size()); }
};
