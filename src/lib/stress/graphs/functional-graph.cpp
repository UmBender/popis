#include "test.h"
#include "graphs/functional-graph.cpp"

void check(const vector<int> &f) {
    int n = f.size();
    FunctionalGraph g(f);
    // v is on a cycle when it comes back to itself
    vector<bool> onCycle(n, false);
    for (int v = 0; v < n; v++)
        for (int u = f[v], i = 0; i < n; i++, u = f[u])
            if (u == v) onCycle[v] = true;
    int total = 0;
    for (size_t c = 0; c < g.cycles.size(); c++) {
        const auto &cycle = g.cycles[c];
        total += cycle.size();
        for (size_t i = 0; i < cycle.size(); i++) {
            int v = cycle[i];
            CHECK(onCycle[v]);
            CHECK_EQ(f[v], cycle[(i + 1) % cycle.size()]);
            CHECK_EQ(g.cyc[v], (int)c);
            CHECK_EQ(g.pos[v], (int)i);
        }
    }
    CHECK_EQ(total, (int)count(onCycle.begin(), onCycle.end(), true));
    for (int v = 0; v < n; v++) {
        int u = v, steps = 0;
        while (!onCycle[u]) u = f[u], steps++;
        CHECK_EQ(g.dist[v], steps);
        CHECK_EQ(g.cycles[g.cyc[v]][g.pos[v]], u);
        for (int k = 0, w = v; k <= 2 * n + 2; k++, w = f[w]) CHECK_EQ(g.jump(v, k), w);
        // far jumps: whole turns of the cycle change nothing
        long long len = g.cycles[g.cyc[v]].size(), far = 1000000000000000000LL;
        CHECK_EQ(g.jump(v, far), g.jump(v, steps + (far - steps) % len));
    }
}

int main() {
    check({});
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(1, 30), shape = (int)test::rnd(0, 3);
        vector<int> f(n);
        if (shape == 0) { // any function
            for (int &x : f) x = (int)test::rnd(0, n - 1);
        } else if (shape == 1) { // permutation
            iota(f.begin(), f.end(), 0);
            shuffle(f.begin(), f.end(), test::gen);
        } else if (shape == 2) { // only self-loops
            iota(f.begin(), f.end(), 0);
        } else { // a long tail into a short cycle, relabelled
            vector<int> id(n);
            iota(id.begin(), id.end(), 0);
            shuffle(id.begin(), id.end(), test::gen);
            int back = (int)test::rnd(0, min(n - 1, 3));
            for (int i = 0; i < n; i++) f[id[i]] = id[i ? i - 1 : back];
        }
        check(f);
    }
}
