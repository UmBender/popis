#include "test.h"
#include "math/euler-phi.cpp"

int main() {
    const int N = 3000;
    vector<int> phi = phiTable(N), mu = mobiusTable(N);
    CHECK_EQ((int)phi.size(), N + 1);
    CHECK_EQ(phi[0], 0);
    CHECK_EQ(mu[0], 0);
    for (int n = 1; n <= N; n++) {
        int coprime = 0;
        for (int k = 1; k <= n; k++) coprime += gcd(k, n) == 1;
        // definition of mu: 0 with a squared factor, else (-1)^(number of primes)
        int sign = 1;
        for (int d = 2, m = n; d <= m; d++)
            if (m % d == 0) {
                m /= d, sign = -sign;
                if (m % d == 0) {
                    sign = 0;
                    break;
                }
            }
        CHECK_EQ(eulerPhi(n), (long long)coprime);
        CHECK_EQ(phi[n], coprime);
        CHECK_EQ(mu[n], sign);
    }
    for (int n = 0; n <= 40; n++) {
        CHECK(phiTable(n) == vector<int>(phi.begin(), phi.begin() + n + 1));
        CHECK(mobiusTable(n) == vector<int>(mu.begin(), mu.begin() + n + 1));
    }
    CHECK_EQ(eulerPhi(999999999989LL), 999999999988LL);             // prime
    CHECK_EQ(eulerPhi(1LL << 62), 1LL << 61);                       // power of two
    CHECK_EQ(eulerPhi(1000003LL * 1000003), 1000003LL * 1000002);   // prime square
}
