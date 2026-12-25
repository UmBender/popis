#include "test.h"
#include "techniques/ternary-search.cpp"

// strictly up to `peak`, flat for `width` indices, then strictly down
void check(int n, int peak, int width, long long step, long long base) {
    vector<long long> a(n, test::rnd(-step, step));
    for (int i = peak - 1; i >= 0; i--) a[i] = a[i + 1] - test::rnd(1, step);
    for (int i = peak + width; i < n; i++) a[i] = a[i - 1] - test::rnd(1, step);
    long long got = ternarySearch(base, base + n, [&](long long i) {
        CHECK(base <= i && i < base + n);
        return a[i - base];
    });
    CHECK_EQ(got, base + (max_element(a.begin(), a.end()) - a.begin()));
}

int main() {
    auto never = [](int) {
        CHECK(false);
        return 0;
    };
    CHECK_EQ(ternarySearch(3, 3, never), 3);
    CHECK_EQ(ternarySearch(5, 2, never), 2);

    // every peak and plateau of 1 to 4 elements, the ends included
    for (int it = 0; it < 50; it++)
        for (int n = 1; n <= 4; n++)
            for (int peak = 0; peak < n; peak++)
                for (int width = 1; peak + width <= n; width++)
                    check(n, peak, width, it % 2 ? 1 : 1000000000000LL, test::rnd(-5, 5));

    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(1, it % 100 ? 30 : 2000);
        int peak = test::rnd(0, 3) ? (int)test::rnd(0, n - 1) : (test::rnd(0, 1) ? n - 1 : 0);
        int width = test::rnd(0, 1) ? 1 : (int)test::rnd(1, n - peak);
        check(n, peak, width, test::rnd(1, 1000), test::rnd(-1000000000000LL, 1000000000000LL));
    }
}
