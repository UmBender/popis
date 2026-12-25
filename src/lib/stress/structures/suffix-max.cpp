#include "test.h"
#include "structures/suffix-max.cpp"
using ll = long long;

int main() {
    SuffixMax<int, ll> empty;
    CHECK(!empty.query(0));

    for (int it = 0; it < 500; it++) {
        SuffixMax<ll, ll> s;
        vector<pair<ll, ll>> all;
        ll keys = it % 2 ? 4 : (ll)1e12, vals = it % 3 ? 4 : (ll)1e12;
        for (int op = 0; op < 80; op++) {
            ll k = test::rnd(-keys, keys), v = test::rnd(-vals, vals);
            s.add(k, v);
            all.push_back({k, v});
            for (ll q : {k, k + 1, test::rnd(-keys, keys)}) {
                optional<ll> want;
                for (auto [key, val] : all)
                    if (key >= q && (!want || val > *want)) want = val;
                auto got = s.query(q);
                CHECK_EQ(got.has_value(), want.has_value());
                if (want) CHECK_EQ(*got, *want);
            }
        }
    }
}
