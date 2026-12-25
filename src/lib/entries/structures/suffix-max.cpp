// SPDX-License-Identifier: MIT
template <class K, class V> struct SuffixMax {
    map<K, V> front;  // only undominated pairs: values strictly decrease as keys grow
    void add(K k, V v) {
        auto it = front.lower_bound(k);
        if (it != front.end() && !(it->second < v)) return;
        it = front.insert_or_assign(it, k, v);
        while (it != front.begin() && !(v < prev(it)->second)) front.erase(prev(it));
    }
    // max v among the pairs with key >= k
    optional<V> query(K k) const {
        auto it = front.lower_bound(k);
        if (it == front.end()) return nullopt;
        return it->second;
    }
};
