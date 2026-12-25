#include "test.h"
#include "infra/simd-loops.cpp"

void compare(const vector<int> &a) {
    // a copy at every offset inside a register: unaligned loads, exact bounds for ASan
    for (int shift = 0; shift < 8; shift++) {
        vector<int> b(shift + a.size());
        copy(a.begin(), a.end(), b.begin() + shift);
        const int *p = b.data() + shift;
        CHECK_EQ(simdSum(p, (int)a.size()), accumulate(a.begin(), a.end(), 0LL));
        CHECK_EQ(simdMax(p, (int)a.size()),
                 a.empty() ? INT_MIN : *max_element(a.begin(), a.end()));
    }
}

int main() {
    CHECK_EQ(simdSum(nullptr, 0), 0LL);
    CHECK_EQ(simdMax(nullptr, 0), INT_MIN);
    for (int n = 0; n <= 40; n++) {
        compare(vector<int>(n, INT_MAX));  // far beyond 32 bits
        compare(vector<int>(n, INT_MIN));
        for (int it = 0; it < 50; it++) {
            compare(test::rndVec(n, INT_MIN, INT_MAX));
            compare(test::rndVec(n, -3, 3));
        }
    }
    compare(test::rndVec(100003, INT_MIN, INT_MAX));
}
