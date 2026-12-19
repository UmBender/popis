#include "test.h"
#include "graphs/topo-sort.cpp"

// vertices that are on a cycle or reachable from one (never in a topological order)
static vector<char> afterCycle(const vector<vector<int>> &g) {
    int n = (int)g.size();
    vector<vector<char>> r(n, vector<char>(n, 0));  // r[u][v]: path u -> v with >= 1 edge
    for (int u = 0; u < n; u++)
        for (int v : g[u]) r[u][v] = 1;
    for (int k = 0; k < n; k++)
        for (int u = 0; u < n; u++)
            for (int v = 0; v < n; v++) r[u][v] |= r[u][k] && r[k][v];
    vector<char> bad(n, 0);
    for (int c = 0; c < n; c++)
        if (r[c][c])
            for (int v = 0; v < n; v++) bad[v] |= v == c || r[c][v];
    return bad;
}

static bool valid(const vector<vector<int>> &g, const vector<int> &order) {
    int n = (int)g.size();
    vector<int> pos(n, -1);
    for (int i = 0; i < (int)order.size(); i++) {
        if (order[i] < 0 || order[i] >= n || pos[order[i]] != -1) return false;
        pos[order[i]] = i;
    }
    for (int u = 0; u < n; u++)
        for (int v : g[u])
            if (pos[v] != -1 && (pos[u] == -1 || pos[u] >= pos[v])) return false;
    return true;
}

int main() {
    CHECK(topoSort({}).empty());
    CHECK_EQ(topoSort({{}}), vector<int>({0}));
    CHECK_EQ(topoSort({{1}, {}}), vector<int>({0, 1}));
    CHECK_EQ(topoSort({{}, {0}}), vector<int>({1, 0}));
    CHECK(topoSort({{0}}).empty());                         // self-loop
    CHECK_EQ(topoSort({{1}, {2}, {1}, {}}, true), vector<int>({0, 3}));  // 1 <-> 2 blocks 1, 2
    // smallest order: 3 and 2 are free at the start, 0 only after 2
    vector<vector<int>> g = {{}, {}, {0}, {1}};
    CHECK_EQ(topoSort(g, true), vector<int>({2, 0, 3, 1}));
    // parallel edges
    CHECK_EQ(topoSort({{1, 1}, {}}, true), vector<int>({0, 1}));
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 7), m = (int)test::rnd(0, 12);
        bool dag = test::rnd(0, 1);
        vector<int> perm(n);
        iota(perm.begin(), perm.end(), 0);
        shuffle(perm.begin(), perm.end(), test::gen);
        vector<vector<int>> h(n);
        for (int e = 0; e < m && n > 0; e++) {
            int a = (int)test::rnd(0, n - 1), b = (int)test::rnd(0, n - 1);
            if (dag) {
                if (a == b) continue;
                if (a > b) swap(a, b);
                a = perm[a], b = perm[b];
            }
            h[a].push_back(b);
        }
        auto bad = afterCycle(h);
        int good = n - (int)count(bad.begin(), bad.end(), 1);
        for (bool smallest : {false, true}) {
            auto order = topoSort(h, smallest);
            CHECK_EQ((int)order.size(), good);
            CHECK(valid(h, order));
            for (int v : order) CHECK(!bad[v]);
        }
        // the smallest order, by brute force over permutations of the good vertices
        if (good == n) {
            vector<int> p(n);
            iota(p.begin(), p.end(), 0);
            do {
                if (valid(h, p)) break;
            } while (next_permutation(p.begin(), p.end()));
            CHECK_EQ(topoSort(h, true), p);
        }
    }
}
