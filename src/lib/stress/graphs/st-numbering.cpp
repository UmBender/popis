#include "test.h"
#include "graphs/st-numbering.cpp"

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(2, 7), density = (int)test::rnd(0, 100);
        int s = (int)test::rnd(0, n - 1), t = (s + (int)test::rnd(1, n - 1)) % n;
        vector<vector<int>> g(n);
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++)
                if (test::rnd(1, 100) <= density) g[u].push_back(v), g[v].push_back(u);
        for (auto &a : g) shuffle(a.begin(), a.end(), test::gen);
        auto valid = [&](const vector<int> &order) {
            if ((int)order.size() != n || order.front() != s || order.back() != t) return false;
            vector<int> pos(n, -1);
            for (int i = 0; i < n; i++) pos[order[i]] = i;
            if (count(pos.begin(), pos.end(), -1)) return false;
            for (int i = 1; i + 1 < n; i++) {
                int before = 0, after = 0;
                for (int u : g[order[i]]) (pos[u] < i ? before : after)++;
                if (!before || !after) return false;
            }
            return true;
        };
        vector<int> middle;
        for (int v = 0; v < n; v++)
            if (v != s && v != t) middle.push_back(v);
        bool exists = false;
        do {
            vector<int> order = {s};
            order.insert(order.end(), middle.begin(), middle.end());
            order.push_back(t);
            exists = exists || valid(order);
        } while (next_permutation(middle.begin(), middle.end()));
        vector<int> got = stNumbering(g, s, t);
        CHECK_EQ(!got.empty(), exists);
        if (exists) CHECK(valid(got));
    }
}
