// The template owns main, so the checks run around it: before, from a constructor that feeds cin,
// and after, from the destructor.
#define LOCAL
#include "test.h"
#include "infra/contest-template.cpp"

struct Around {
    istringstream in;
    Around() {
        for (int it = 0; it < 200; it++) {
            ll x = test::rnd(-1000000000000LL, 1000000000000LL), y = test::rnd(0, 9);
            ostringstream out;
            auto *old = cerr.rdbuf(out.rdbuf());
            dbg(x, y);
            cerr.rdbuf(old);
            CHECK_EQ(out.str(), "[x, y] = " + to_string(x) + " " + to_string(y) + "\n");
        }
        in.str(to_string(test::rnd(1, 1000)) + "\n");
        // unsync first: the later call in main is then a no-op and keeps this buffer
        ios::sync_with_stdio(false);
        cin.rdbuf(in.rdbuf());
    }
    // main must have read the number of test cases
    ~Around() {
        string left;
        if (in >> left) {
            fputs("contest-template: main did not read t\n", stderr);
            _Exit(1);
        }
    }
} around;
