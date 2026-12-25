// SPDX-License-Identifier: MIT
// Title: Mergeable heap (pb_ds pairing heap)
// Description: Priority queue that joins another one and changes or erases any element by its handle.
// Usage:
//   MergeableHeap<int> h;               // max on top; greater<int> for min
//   auto it = h.push(v);                // handle, valid until the element leaves the heap
//   h.modify(it, v); h.erase(it);
//   h.join(other);                      // moves everything into h; other ends empty
//   top and pop require a non-empty heap.
// Complexity: push, top and join O(1); pop, erase and modify O(log n) amortized. GNU C++ only.
#include <ext/pb_ds/priority_queue.hpp>

template <class T, class Cmp = less<T>>
struct MergeableHeap {
    using Heap = __gnu_pbds::priority_queue<T, Cmp, __gnu_pbds::pairing_heap_tag>;
    using Handle = typename Heap::point_iterator;
    Heap heap;
    Handle push(const T &v) { return heap.push(v); }
    const T &top() const { return heap.top(); }
    void pop() { heap.pop(); }
    void modify(Handle h, const T &v) { heap.modify(h, v); }
    void erase(Handle h) { heap.erase(h); }
    void join(MergeableHeap &other) { heap.join(other.heap); }
    int size() const { return (int)heap.size(); }
    bool empty() const { return heap.empty(); }
};
