#include "test.h"
#include "techniques/constant-intervals.cpp"
using ll = long long;
using Run = pair<pair<ll, ll>, ll>;

template <class F> static vector<Run> run(ll lo, ll hi, F f) {
    vector<Run> out;
    constantIntervals(lo, hi, f, [&](ll a, ll b, ll v) { out.push_back({{a, b}, v}); });
    return out;
}

// at most 2 bit_width(length) + 1 evaluations for each stretch, as the complexity says
template <class F> static void checkCost(ll lo, ll hi, F f) {
    ll calls = 0, allowed = 0;
    constantIntervals(
        lo, hi, [&](ll x) { return calls++, f(x); },
        [&](ll a, ll b, ll) { allowed += 2 * bit_width(uint64_t(b - a)) + 1; });
    CHECK(calls <= allowed);
}

// one point at a time
template <class F> static vector<Run> naive(ll lo, ll hi, F f) {
    vector<Run> out;
    for (ll x = lo; x < hi; x++)
        if (!out.empty() && out.back().second == f(x)) out.back().first.second = x + 1;
        else out.push_back({{x, x + 1}, f(x)});
    return out;
}

int main() {
    auto id = [](ll x) { return x; };
    auto one = [](ll) { return 1LL; };
    CHECK(run(5, 5, id).empty());
    CHECK(run(5, 2, id).empty());
    CHECK(run(-3, -2, id) == naive(-3, -2, id));
    CHECK(run(-50, 50, id) == naive(-50, 50, id));
    CHECK(run(0, 1000, one) == naive(0, 1000, one));
    const ll big = 4000000000000000000LL;
    CHECK((run(0, big, one) == vector<Run>{{{0, big}, 1}}));
    auto half = [](ll x) { return ll(x >= 3000000000000000000LL); };
    CHECK((run(0, big, half) ==
           vector<Run>{{{0, 3000000000000000000LL}, 0}, {{3000000000000000000LL, big}, 1}}));
    checkCost(0, big, one);
    checkCost(0, big, half);
    checkCost(1, 1000001, [](ll i) { return 1000000 / i; });
    for (int it = 0; it < 5000; it++) {
        ll lo = test::rnd(-20, 20), hi = lo + test::rnd(0, 80);
        vector<ll> values = test::rndVec<ll>(hi - lo, 0, test::rnd(0, 30));
        sort(values.begin(), values.end());
        if (test::rnd(0, 1)) reverse(values.begin(), values.end());
        auto f = [&](ll x) {
            CHECK(lo <= x && x < hi);
            return values[x - lo];
        };
        CHECK(run(lo, hi, f) == naive(lo, hi, f));
    }
}
