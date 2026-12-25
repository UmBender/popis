// SPDX-License-Identifier: MIT
// Title: Order statistics tree (pb_ds)
// Description: std::set and std::map that also count the keys below x and find the k-th key.
// Usage:
//   OrderedSet<pair<int, int>> s;       // repeated values: {value, id}
//   s.order_of_key(x)                   // keys strictly smaller than x
//   s.find_by_order(k)                  // iterator to the k-th key (from 0), end() if k >= size()
//   OrderedMap<int, int> m;             // same calls, with a value per key
// Complexity: O(log n) per operation, O(n) memory. GNU C++ only.
#include <ext/pb_ds/assoc_container.hpp>
#include <ext/pb_ds/tree_policy.hpp>
using __gnu_pbds::null_type, __gnu_pbds::rb_tree_tag, __gnu_pbds::tree;
using __gnu_pbds::tree_order_statistics_node_update;

template <class K>
using OrderedSet = tree<K, null_type, less<K>, rb_tree_tag, tree_order_statistics_node_update>;

template <class K, class V>
using OrderedMap = tree<K, V, less<K>, rb_tree_tag, tree_order_statistics_node_update>;
