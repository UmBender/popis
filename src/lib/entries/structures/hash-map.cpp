// SPDX-License-Identifier: MIT
// Title: Fast hash table (pb_ds)
// Description: gp_hash_table with a hash seeded from the clock, for integer and pair keys.
// Usage:
//   HashMap<long long, int> h;          // h[k], h.find(k), h.erase(k), h.size()
//   HashMap<pair<int, int>, int> p;     // pair keys
//   The iteration order changes from run to run.
// Complexity: O(1) expected per operation, O(n) memory. GNU C++ only.
#include <ext/pb_ds/assoc_container.hpp>
using __gnu_pbds::gp_hash_table;

struct SeededHash {
    uint64_t seed = chrono::steady_clock::now().time_since_epoch().count();
    size_t operator()(uint64_t x) const {  // splitmix64
        x += seed + 0x9e3779b97f4a7c15;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9;
        x = (x ^ (x >> 27)) * 0x94d049bb133111eb;
        return x ^ (x >> 31);
    }
    template <class A, class B>
    size_t operator()(const pair<A, B> &p) const {
        uint64_t first = (*this)((uint64_t)p.first);
        return (*this)(first + (uint64_t)p.second);
    }
};

template <class K, class V>
using HashMap = gp_hash_table<K, V, SeededHash>;
