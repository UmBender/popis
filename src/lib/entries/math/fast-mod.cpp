// SPDX-License-Identifier: MIT
// Title: Fast modular reduction
// Description: a mod m by Barrett reduction, for an m known only at run time and used many times.
// Usage:
//   FastMod f(1000000007);
//   f.reduce(x * y)          // (x * y) % 1000000007
//   m >= 1; a is any unsigned 64-bit value; the result is in [0, m).
// Complexity: O(1) per reduction.
struct FastMod {
    unsigned long long m, inv;
    FastMod(unsigned long long m) : m(m), inv(~0ULL / m) {}
    unsigned long long reduce(unsigned long long a) const {
        // the estimated quotient is exact or one short, so one subtraction fixes it
        unsigned long long q = (unsigned long long)((unsigned __int128)inv * a >> 64);
        unsigned long long r = a - q * m;
        return r >= m ? r - m : r;
    }
};
