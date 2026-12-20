// SPDX-License-Identifier: MIT
// Title: Modular integer
// Description: Integer modulo m with + - * / pow inv; static modulus, or dynamic (set at runtime).
// Usage:
//   using Mint = ModInt<998244353>;           // static modulus (or ModInt<1000000007>), 1 <= M < 2^31
//   Mint a = -5, b = 1LL << 40;               // any integer type and sign, reduced into [0, mod)
//   a + b; a - b; a * b; a / b; -a; a += 3; 2 * a; a == b; a.pow(e); a.inv(); a.val(); cin >> a; cout << a;
//   using DMint = ModInt<0>; DMint::setMod(m);   // dynamic modulus 1 <= m < 2^31 (998244353 until set);
//                                                // ModInt<-1>, ModInt<-2>, ... are independent ones
//   // inv() and / work for any modulus when gcd(val, mod) = 1, else inv() is 0; pow(-e) = inv().pow(e)
// Complexity: O(1) per + - * (one 64-bit %), O(log mod) per inv and /, O(log e) per pow.
template <int M> struct ModInt {
    static inline unsigned dyn = 998244353;  // modulus of a dynamic ModInt (M <= 0)
    unsigned v = 0;

    static constexpr int mod() {
        if constexpr (M > 0) return M;
        else return (int)dyn;
    }
    static void setMod(int m)
        requires(M <= 0)
    {
        dyn = m;
    }
    static ModInt raw(int x) {  // x already in [0, mod)
        ModInt r;
        r.v = x;
        return r;
    }

    ModInt() = default;
    template <class T>
        requires is_integral_v<T>
    ModInt(T x) {
        if constexpr (is_signed_v<T>) {
            long long r = (long long)x % mod();
            v = unsigned(r < 0 ? r + mod() : r);
        } else {
            v = unsigned((unsigned long long)x % mod());
        }
    }

    int val() const { return (int)v; }

    ModInt &operator+=(ModInt o) {
        v += o.v;
        if (v >= (unsigned)mod()) v -= mod();
        return *this;
    }
    ModInt &operator-=(ModInt o) {
        v += mod() - o.v;
        if (v >= (unsigned)mod()) v -= mod();
        return *this;
    }
    ModInt &operator*=(ModInt o) {
        v = unsigned((unsigned long long)v * o.v % mod());
        return *this;
    }
    ModInt &operator/=(ModInt o) { return *this *= o.inv(); }
    ModInt &operator++() { return *this += 1; }
    ModInt &operator--() { return *this -= 1; }
    ModInt operator++(int) {
        ModInt r = *this;
        ++*this;
        return r;
    }
    ModInt operator--(int) {
        ModInt r = *this;
        --*this;
        return r;
    }
    ModInt operator+() const { return *this; }
    ModInt operator-() const { return ModInt() - *this; }

    ModInt pow(long long e) const {
        if (e < 0) return inv().pow(-e);
        ModInt r = 1, b = *this;
        for (; e; e >>= 1, b *= b)
            if (e & 1) r *= b;
        return r;
    }
    ModInt inv() const {  // extended Euclid: x * v = a (mod m) and y * v = b (mod m) throughout
        long long a = v, b = mod(), x = 1, y = 0;
        while (b) {
            long long q = a / b;
            swap(a -= q * b, b);
            swap(x -= q * y, y);
        }
        return a == 1 ? ModInt(x) : ModInt();
    }

    friend ModInt operator+(ModInt a, ModInt b) { return a += b; }
    friend ModInt operator-(ModInt a, ModInt b) { return a -= b; }
    friend ModInt operator*(ModInt a, ModInt b) { return a *= b; }
    friend ModInt operator/(ModInt a, ModInt b) { return a /= b; }
    friend bool operator==(ModInt a, ModInt b) { return a.v == b.v; }
    friend ostream &operator<<(ostream &os, ModInt a) { return os << a.v; }
    friend istream &operator>>(istream &is, ModInt &a) {
        long long x;
        is >> x;
        a = x;
        return is;
    }
};

// Title: Binomials modulo a prime
// Description: Inverses of 1..n in O(n), factorials and inverse factorials for C(n, k), P(n, k) with ModInt.
// Usage:
//   Comb<Mint> cb(n);          // tables up to n (optional: they grow on demand); prime mod > n
//   cb.C(n, k); cb.P(n, k);    // binomial, arrangements; 0 if n < 0, k < 0 or k > n
//   cb.fact(i); cb.ifact(i); cb.inv(i);   // i!, 1 / i!, 1 / i (i >= 1)
//   // dynamic modulus: build the Comb after setMod (the tables belong to one modulus)
// Complexity: O(n) to build up to n, O(1) per query.
// Requires: math/modint
template <class Mint> struct Comb {
    vector<Mint> f{1}, fi{1}, iv{0};

    Comb(int n = 0) { grow(n); }
    void grow(int n) {
        for (int i = (int)f.size(); i <= n; i++) {
            int p = Mint::mod();
            iv.push_back(i == 1 ? Mint(1) : -Mint(p / i) * iv[p % i]);  // p = (p / i) i + p % i
            f.push_back(f[i - 1] * i);
            fi.push_back(fi[i - 1] * iv[i]);
        }
    }
    Mint fact(int i) { return grow(i), f[i]; }
    Mint ifact(int i) { return grow(i), fi[i]; }
    Mint inv(int i) { return grow(i), iv[i]; }
    Mint C(int n, int k) {
        if (n < 0 || k < 0 || k > n) return 0;
        return grow(n), f[n] * fi[k] * fi[n - k];
    }
    Mint P(int n, int k) {
        if (n < 0 || k < 0 || k > n) return 0;
        return grow(n), f[n] * fi[n - k];
    }
};
