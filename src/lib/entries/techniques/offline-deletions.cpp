// SPDX-License-Identifier: MIT
// Title: Offline deletions (divide and conquer on time)
// Description: Answers insertions, removals and queries with a structure that only inserts and undoes.
// Usage:
//   vector<pair<char, K>> events;   // {'+', x} inserts, {'-', x} removes one copy, {'?', x} asks
//   offlineDeletions(events, add, undo, query)
//   add(x) inserts x; undo() reverts the latest add not yet reverted;
//   query(i) answers events[i], called with i increasing.
//   K needs operator<; a '-' with no copy left does nothing; every add is undone at the end.
// Complexity: O(q log q) calls of add and undo, O(q log q) memory.
template <class K, class Add, class Undo, class Query>
void offlineDeletions(const vector<pair<char, K>> &events, Add add, Undo undo, Query query) {
    int q = (int)events.size();
    if (q == 0) return;
    vector<vector<int>> seg(4 * q);  // the '+' events whose element lives through the whole node
    // element of events[e] is present during [e, to)
    auto cover = [&](auto &&self, int node, int l, int r, int e, int to) -> void {
        if (to <= l || r <= e) return;
        if (e <= l && r <= to) {
            seg[node].push_back(e);
            return;
        }
        int mid = l + (r - l) / 2;
        self(self, 2 * node, l, mid, e, to);
        self(self, 2 * node + 1, mid, r, e, to);
    };
    map<K, vector<int>> open;  // '+' events not removed yet, per element
    for (int i = 0; i < q; i++) {
        if (events[i].first == '+') open[events[i].second].push_back(i);
        if (events[i].first != '-') continue;
        auto it = open.find(events[i].second);
        if (it == open.end() || it->second.empty()) continue;
        cover(cover, 1, 0, q, it->second.back(), i);
        it->second.pop_back();
    }
    for (const auto &entry : open)
        for (int e : entry.second) cover(cover, 1, 0, q, e, q);

    auto solve = [&](auto &&self, int node, int l, int r) -> void {
        for (int e : seg[node]) add(events[e].second);
        if (r - l == 1) {
            if (events[l].first == '?') query(l);
        } else {
            int mid = l + (r - l) / 2;
            self(self, 2 * node, l, mid);
            self(self, 2 * node + 1, mid, r);
        }
        for (size_t k = 0; k < seg[node].size(); k++) undo();
    };
    solve(solve, 1, 0, q);
}
