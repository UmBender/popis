#include "test.h"
#include "structures/interval-set.cpp"

int main() {
    for (int it = 0; it < 3000; it++) {
        int m = (int)test::rnd(1, 24);
        IntervalSet<> s;
        vector<bool> in(m, false);  // cell i stands for [i, i + 1)
        for (int q = 0; q < 30; q++) {
            int l = (int)test::rnd(0, m), r = (int)test::rnd(0, m);
            if (q % 5 == 0) r = l;  // empty
            bool add = test::rnd(0, 1);
            if (add) s.add(l, r);
            else s.remove(l, r);
            for (int i = l; i < r; i++) in[i] = add;
            vector<pair<long long, long long>> want;
            for (int i = 0; i < m; i++) {
                if (!in[i]) continue;
                if (!want.empty() && want.back().second == i) want.back().second++;
                else want.push_back({i, i + 1});
            }
            CHECK_EQ(s.intervals(), want);
            CHECK_EQ(s.total(), (long long)count(in.begin(), in.end(), true));
            for (int x = -1; x <= m; x++) CHECK_EQ(s.contains(x), x >= 0 && x < m && in[x]);
        }
    }
}
