#include "test.h"
#include "structures/dsu-range.cpp"

int main() {
    RangeDsu none;
    none.unite(0, 0, 0, [](int, int) { CHECK(false); });

    for (int it = 0; it < 1500; it++) {
        int n = it < 30 ? 1 : (int)test::rnd(1, 40);
        RangeDsu dsu(n);
        vector<int> lab(n);  // naive: class label of every element
        iota(lab.begin(), lab.end(), 0);
        auto merge = [&](int x, int y) {
            int from = lab[y], to = lab[x];
            if (from != to)
                for (int &l : lab)
                    if (l == from) l = to;
        };
        vector<int> seen(lab);  // the same classes, built only from the calls of f
        for (int q = 0; q < 12; q++) {
            int len = q % 3 == 0 ? (int)test::rnd(0, min(n, 1)) : (int)test::rnd(0, n);
            int a = (int)test::rnd(0, n - len), b = (int)test::rnd(0, n - len);
            if (a == n || b == n) continue;
            for (int i = 0; i < len; i++) merge(a + i, b + i);
            dsu.unite(a, b, len, [&](int x, int y) {
                CHECK(seen[x] != seen[y]);
                CHECK_EQ(dsu.find(y), dsu.find(x));
                int from = seen[y], to = seen[x];
                for (int &l : seen)
                    if (l == from) l = to;
            });
            for (int x = 0; x < n; x++)
                for (int y = 0; y < n; y++) {
                    CHECK_EQ(dsu.same(x, y), lab[x] == lab[y]);
                    CHECK_EQ(seen[x] == seen[y], lab[x] == lab[y]);
                }
        }
    }
}
