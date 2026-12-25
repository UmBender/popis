#include "test.h"
#include "graphs/binary-lifting.cpp"

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(1, 40), shape = it % 4;  // path, star, one tree, forest
        vector<int> label(n), par(n, -1), value(n, 0);
        iota(label.begin(), label.end(), 0);
        shuffle(label.begin(), label.end(), test::gen);
        for (int i = 1; i < n; i++) {
            int p = shape == 0 ? i - 1 : shape == 1 ? 0 : (int)test::rnd(0, i - 1);
            if (shape == 3 && test::rnd(0, 4) == 0) continue;
            par[label[i]] = label[p];
        }
        // never grows towards the root, so value <= limit is monotone going up
        for (int i = 0; i < n; i++) {
            int v = label[i];
            value[v] = par[v] == -1 ? (int)test::rnd(0, 10) : value[par[v]] + (int)test::rnd(0, 3);
        }
        BinaryLifting up(par);
        auto chain = [&](int v) {
            vector<int> c;
            for (; v != -1; v = par[v]) c.push_back(v);
            return c;
        };
        for (int q = 0; q < 100; q++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1), k = (int)test::rnd(0, n + 2);
            vector<int> a = chain(u), b = chain(v);
            CHECK_EQ(up.kth(u, k), k < (int)a.size() ? a[k] : -1);
            int lca = -1;
            for (int x : a)
                if (lca == -1 && find(b.begin(), b.end(), x) != b.end()) lca = x;
            CHECK_EQ(up.lca(u, v), lca);
            int limit = (int)test::rnd(-1, 60), first = -1;
            auto pred = [&](int x) { return value[x] <= limit; };
            for (int x : a)
                if (first == -1 && pred(x)) first = x;
            CHECK_EQ(up.firstTrue(u, pred), first);
        }
    }
}
