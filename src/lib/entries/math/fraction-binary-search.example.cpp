// SPDX-License-Identifier: MIT
int main() {
    // smallest fraction with q <= n whose square is at least 1/2, with integers only
    auto pred = [](long long p, long long q) { return 2 * (__int128)p * p >= (__int128)q * q; };
    for (long long n : {10LL, 1000LL, 1000000LL}) {
        auto [p, q] = fractionBinarySearch(pred, n);
        cout << p << '/' << q << '\n';
    }
}
