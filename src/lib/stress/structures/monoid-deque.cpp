#include "test.h"
#include "structures/monoid-deque.cpp"

// x -> first * x + second; op(f, g) applies f and then g, so it does not commute
using Affine = pair<long long, long long>;
const long long MOD = 998244353;
Affine op(Affine f, Affine g) {
    return {f.first * g.first % MOD, (f.second * g.first + g.second) % MOD};
}
Affine e() { return {1, 0}; }

int main() {
    for (int it = 0; it < 1500; it++) {
        MonoidDeque<Affine, op, e> q;
        deque<Affine> d;
        int bias = (int)test::rnd(1, 9);  // how often it grows
        for (int i = 0; i < 200; i++) {
            bool atBack = test::rnd(0, 1);
            if (d.empty() || test::rnd(0, 9) < bias) {
                Affine f{test::rnd(0, 20), test::rnd(0, 20)};
                if (atBack) q.pushBack(f), d.push_back(f);
                else q.pushFront(f), d.push_front(f);
            } else {
                if (atBack) q.popBack(), d.pop_back();
                else q.popFront(), d.pop_front();
            }
            Affine want = e();
            for (auto &f : d) want = op(want, f);
            CHECK_EQ(q.query(), want);
            CHECK_EQ(q.size(), (int)d.size());
        }
    }
}
