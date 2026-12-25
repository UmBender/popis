#include "test.h"
#include "structures/mergeable-heap.cpp"
using Item = pair<int, int>;  // {value, id}: unique, so the top is known

// several heaps against multisets, joined in chains, with handles followed across joins
template <class Cmp> void run(int k, int ops, int range) {
    vector<MergeableHeap<Item, Cmp>> heaps(k);
    vector<multiset<Item, Cmp>> ref(k);
    vector<typename MergeableHeap<Item, Cmp>::Handle> handle;
    vector<Item> item;
    auto value = [&] { return (int)test::rnd(-range, range); };
    for (int op = 0; op < ops; op++) {
        int i = (int)test::rnd(0, k - 1), type = (int)test::rnd(0, 6);
        if (type <= 2) {
            Item x{value(), (int)item.size()};
            handle.push_back(heaps[i].push(x)), item.push_back(x), ref[i].insert(x);
        } else if (type == 3 && !ref[i].empty()) {
            heaps[i].pop(), ref[i].erase(prev(ref[i].end()));
        } else if (type <= 5 && !ref[i].empty()) {
            auto it = ref[i].begin();
            advance(it, test::rnd(0, (int)ref[i].size() - 1));
            Item old = *it;
            ref[i].erase(it);
            if (type == 4) {
                Item x{value(), old.second};  // raises or lowers the priority
                heaps[i].modify(handle[old.second], x), item[old.second] = x, ref[i].insert(x);
            } else {
                heaps[i].erase(handle[old.second]);
            }
        } else if (type == 6) {
            int j = (int)test::rnd(0, k - 1);
            if (i != j) heaps[i].join(heaps[j]), ref[i].merge(ref[j]);
        }
        for (int h = 0; h < k; h++) {
            CHECK_EQ(heaps[h].size(), (int)ref[h].size());
            CHECK_EQ(heaps[h].empty(), ref[h].empty());
            if (!ref[h].empty()) CHECK_EQ(heaps[h].top(), *ref[h].rbegin());
        }
    }
    for (int h = 0; h < k; h++)
        for (; !ref[h].empty(); ref[h].erase(prev(ref[h].end())), heaps[h].pop())
            CHECK_EQ(heaps[h].top(), *ref[h].rbegin());
}

int main() {
    for (int it = 0; it < 500; it++) run<less<Item>>(4, 100, 10);
    for (int it = 0; it < 500; it++) run<greater<Item>>(4, 100, 1000000000);
    for (int it = 0; it < 50; it++) run<less<Item>>(6, 1000, 50);
}
