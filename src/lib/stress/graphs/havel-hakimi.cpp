#include "test.h"
#include "graphs/havel-hakimi.cpp"

int main() {
    CHECK(havelHakimi({}).has_value() && havelHakimi({})->empty());
    for (int n = 1; n <= 6; n++) {
        vector<pair<int, int>> pairs;
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++) pairs.push_back({u, v});
        set<vector<int>> graphic;  // the degrees of every graph on n vertices
        for (int mask = 0; mask < 1 << pairs.size(); mask++) {
            vector<int> d(n, 0);
            for (size_t i = 0; i < pairs.size(); i++)
                if (mask >> i & 1) d[pairs[i].first]++, d[pairs[i].second]++;
            graphic.insert(d);
        }
        // every sequence with degrees in [-1, n]
        int base = n + 2, total = 1;
        for (int i = 0; i < n; i++) total *= base;
        for (int code = 0; code < total; code++) {
            vector<int> d(n);
            for (int i = 0, x = code; i < n; i++, x /= base) d[i] = x % base - 1;
            auto got = havelHakimi(d);
            CHECK_EQ(got.has_value(), graphic.count(d) > 0);
            if (!got) continue;
            vector<int> have(n, 0);
            set<pair<int, int>> seen;
            for (auto [u, v] : *got) {
                CHECK(u != v);
                CHECK(seen.insert(minmax(u, v)).second);
                have[u]++, have[v]++;
            }
            CHECK_EQ(have, d);
        }
    }
}
