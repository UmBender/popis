// SPDX-License-Identifier: MIT
// Title: Set bits of GNU bitsets
// Description: Visits only the set bits of std::bitset<N> and of tr2::dynamic_bitset (size at run time).
// Usage:
//   bitset<N> b; setBits(b)                       // indices of the set bits, increasing
//   tr2::dynamic_bitset<> d(n); setBits(d)        // same, n chosen at run time
//   Loop: for (size_t i = b._Find_first(); i < b.size(); i = b._Find_next(i))
// Complexity: O(n / 64 + set bits). GNU C++ only.
#include <tr2/dynamic_bitset>

template <size_t N>
vector<int> setBits(const bitset<N> &b) {
    vector<int> out;
    for (size_t i = b._Find_first(); i < b.size(); i = b._Find_next(i)) out.push_back((int)i);
    return out;
}

vector<int> setBits(const tr2::dynamic_bitset<> &b) {
    vector<int> out;
    for (size_t i = b.find_first(); i < b.size(); i = b.find_next(i)) out.push_back((int)i);
    return out;
}
