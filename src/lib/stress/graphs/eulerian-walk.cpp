#include "test.h"
#include "graphs/eulerian-walk.cpp"
using Edges = vector<pair<int, int>>;

void validate(const Edges &edges, bool directed, int start, const vector<int> &walk) {
    CHECK_EQ(walk.size(), edges.size());
    vector<char> seen(edges.size(), 0);
    int at = start;
    for (int id : walk) {
        CHECK(!seen[id]);
        seen[id] = 1;
        auto [u, v] = edges[id];
        CHECK(u == at || (!directed && v == at));
        at = u == at ? v : u;
    }
}

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(1, 5), m = (int)test::rnd(0, 7), start = (int)test::rnd(0, n - 1);
        bool directed = it % 2;
        Edges edges;
        for (int i = 0; i < m; i++) edges.push_back({(int)test::rnd(0, n - 1), (int)test::rnd(0, n - 1)});
        // exhaustive search over every walk from start
        vector<char> used(m, 0);
        auto search = [&](auto self, int v, int left) -> bool {
            if (left == 0) return true;
            for (int i = 0; i < m; i++) {
                if (used[i]) continue;
                auto [a, b] = edges[i];
                int to = a == v ? b : (!directed && b == v ? a : -1);
                if (to < 0) continue;
                used[i] = 1;
                bool found = self(self, to, left - 1);
                used[i] = 0;
                if (found) return true;
            }
            return false;
        };
        bool exists = m > 0 && search(search, start, m);
        vector<int> walk = eulerianWalk(n, edges, directed, start);
        CHECK_EQ(!walk.empty(), exists);
        if (exists) validate(edges, directed, start, walk);
    }
    // long walks always have one: the edges of a random walk, shuffled
    for (int it = 0; it < 200; it++) {
        int n = (int)test::rnd(1, 50), m = (int)test::rnd(1, 500), start = (int)test::rnd(0, n - 1);
        bool directed = it % 2;
        Edges edges;
        for (int i = 0, at = start; i < m; i++) {
            int to = (int)test::rnd(0, n - 1);
            edges.push_back({at, to});
            if (!directed && test::rnd(0, 1)) swap(edges.back().first, edges.back().second);
            at = to;
        }
        shuffle(edges.begin(), edges.end(), test::gen);
        validate(edges, directed, start, eulerianWalk(n, edges, directed, start));
    }
    CHECK(eulerianWalk(0, {}, false, 0).empty());
}
