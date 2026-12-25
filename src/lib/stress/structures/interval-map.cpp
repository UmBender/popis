#include "test.h"
#include "structures/interval-map.cpp"

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = it < 30 ? 1 : (int)test::rnd(1, 24);
        long long start = test::rnd(0, 3);
        IntervalMap<> a(n, start);
        vector<long long> v(n, start);
        for (int q = 0; q < 30; q++) {
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            if (q % 7 == 0) r = l;               // empty
            if (q % 11 == 0) l = 0, r = n;       // everything
            long long x = test::rnd(0, 3);
            a.assign(l, r, x);
            for (int i = l; i < r; i++) v[i] = x;
            for (int i = 0; i < n; i++) CHECK_EQ(a.get(i), v[i]);
            int from = (int)test::rnd(0, n), to = (int)test::rnd(from, n);
            int at = from;
            a.forEach(from, to, [&](int b, int c, long long value) {
                CHECK_EQ(b, at);
                CHECK(b < c && c <= to);
                for (int i = b; i < c; i++) CHECK_EQ(v[i], value);
                at = c;
            });
            CHECK_EQ(at, to);
        }
    }
}
