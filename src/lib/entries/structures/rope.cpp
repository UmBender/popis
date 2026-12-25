// SPDX-License-Identifier: MIT
// Title: Rope (GNU)
// Description: Sequence that cuts, pastes and concatenates in logarithmic time, with O(1) copies.
// Usage:
//   Rope<int> r; r.push_back(x);
//   r.insert(pos, x); r.insert(pos, other);   // before position pos
//   r.erase(pos, count); r.substr(pos, count);
//   r = a + b; r.at(i); Rope<int> old = r;    // the copy is an independent version
// Complexity: O(log n) per edit and access, O(1) copy. GNU C++ only.
#include <ext/rope>

template <class T>
using Rope = __gnu_cxx::rope<T>;
