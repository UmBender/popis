// SPDX-License-Identifier: MIT
int main() {
    long long n = 20;
    // the values of i that share the quotient n / i
    constantIntervals(
        1, n + 1, [n](long long i) { return n / i; },
        [](long long a, long long b, long long q) { cout << '[' << a << ", " << b << ") " << q << '\n'; });
}
