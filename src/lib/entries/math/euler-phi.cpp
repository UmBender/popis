// SPDX-License-Identifier: MIT
// Title: Euler's totient and Moebius
// Description: phi of one number by trial division; tables of phi and mu by a linear sieve.
// Usage:
//   eulerPhi(36)                  // 12
//   vector<int> phi = phiTable(n);     // phi[i] for i in [0, n], phi[0] = 0
//   vector<int> mu = mobiusTable(n);   // mu[i] for i in [0, n], mu[0] = 0
// Complexity: eulerPhi O(sqrt(n)); each table O(n).
long long eulerPhi(long long n) {
    long long r = n;
    for (long long p = 2; p <= n / p; p++)
        if (n % p == 0) {
            while (n % p == 0) n /= p;
            r -= r / p;
        }
    if (n > 1) r -= r / n;
    return r;
}

vector<int> phiTable(int n) {
    vector<int> phi(n + 1), primes;
    if (n >= 1) phi[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!phi[i]) phi[i] = i - 1, primes.push_back(i);
        for (int p : primes) {
            if (p > n / i) break;
            if (i % p == 0) {
                phi[i * p] = phi[i] * p;
                break;
            }
            phi[i * p] = phi[i] * (p - 1);
        }
    }
    return phi;
}

vector<int> mobiusTable(int n) {
    vector<int> mu(n + 1), primes;
    vector<bool> composite(n + 1);
    if (n >= 1) mu[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!composite[i]) mu[i] = -1, primes.push_back(i);
        for (int p : primes) {
            if (p > n / i) break;
            composite[i * p] = true;
            if (i % p == 0) break;  // p * p divides i * p: mu stays 0
            mu[i * p] = -mu[i];
        }
    }
    return mu;
}
