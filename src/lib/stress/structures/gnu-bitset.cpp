#include "test.h"
#include "structures/gnu-bitset.cpp"

vector<int> indices(const vector<bool> &v) {
    vector<int> out;
    for (size_t i = 0; i < v.size(); i++)
        if (v[i]) out.push_back((int)i);
    return out;
}

// both bitsets against vector<bool>, at every density
template <size_t N> void run() {
    for (int it = 0; it < 500; it++) {
        bitset<N> a;
        tr2::dynamic_bitset<> d(N);
        vector<bool> ref(N);
        int percent = vector<int>{0, 2, 50, 100}[it % 4];
        for (size_t i = 0; i < N; i++)
            if (test::rnd(1, 100) <= percent) a.set(i), d.set(i), ref[i] = true;
        CHECK_EQ(setBits(a), indices(ref));
        CHECK_EQ(setBits(d), indices(ref));
        d.flip(), a.flip(), ref.flip();
        CHECK_EQ(setBits(a), indices(ref));
        CHECK_EQ(setBits(d), indices(ref));
        d.reset();
        CHECK_EQ(d.size(), N);
        CHECK(setBits(d).empty());
        d.clear();
        CHECK_EQ((int)d.size(), 0);
        CHECK(setBits(d).empty());
    }
}

int main() {
    run<0>();
    run<1>();
    run<63>();
    run<64>();
    run<65>();
    run<200>();
}
