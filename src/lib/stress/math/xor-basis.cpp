#include "test.h"
#include "math/xor-basis.cpp"
using u = uint64_t;

int main() {
    {
        XorBasis s;
        CHECK_EQ(s.rank(), 0);
        CHECK_EQ(s.kth(0), u(0));
        CHECK_EQ(s.maxXor(), u(0));
        CHECK_EQ(s.maxXor(7), u(7));
        CHECK(s.contains(0));
        CHECK(!s.insert(0));
        CHECK(!s.contains(1));
    }
    {  // all 64 bits
        XorBasis s;
        for (int i = 0; i < 64; i++) CHECK(s.insert(u(1) << i | 1));
        CHECK_EQ(s.rank(), 64);
        CHECK_EQ(s.maxXor(), ~u(0));
        CHECK_EQ(s.kth(~u(0)), ~u(0));
        CHECK_EQ(s.kth(u(1) << 63), u(1) << 63);
        CHECK_EQ(s.kth(12345), u(12345));
    }
    // against every subset of up to 10 values
    for (int it = 0; it < 3000; it++) {
        auto draw = [&]() -> u {
            if (it % 3 == 0) return test::gen();
            if (it % 3 == 1) return test::rnd(0, 15);
            return u(test::rnd(0, 15)) << 60 | u(test::rnd(0, 3));
        };
        XorBasis s;
        set<u> all = {0};
        int n = (int)test::rnd(0, 10);
        u last = 0;
        for (int i = 0; i < n; i++) {
            u x = test::rnd(0, 4) ? draw() : last;  // repeated values
            last = x;
            bool isNew = !all.count(x);
            set<u> next = all;
            for (u y : all) next.insert(x ^ y);
            all = next;
            CHECK_EQ(s.insert(x), isNew);
            CHECK_EQ(u(1) << s.rank(), u(all.size()));
        }
        vector<u> sorted(all.begin(), all.end());
        for (size_t k = 0; k < sorted.size(); k++) {
            CHECK_EQ(s.kth(k), sorted[k]);
            CHECK(s.contains(sorted[k]));
        }
        for (int q = 0; q < 20; q++) {
            u x = draw(), best = 0;
            for (u y : all) best = max(best, x ^ y);
            CHECK_EQ(s.maxXor(x), best);
            CHECK_EQ(s.contains(x), all.count(x) == 1);
        }
        CHECK_EQ(s.maxXor(), sorted.back());
    }
}
