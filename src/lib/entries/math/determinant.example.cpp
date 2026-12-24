// SPDX-License-Identifier: MIT
struct Mint {
    static constexpr long long P = 1000000007;
    long long v;
    Mint(long long x = 0) : v((x % P + P) % P) {}
    Mint operator-(Mint o) const { return Mint(v - o.v); }
    Mint operator*(Mint o) const { return Mint(v * o.v); }
    Mint operator/(Mint o) const {  // Fermat: o^(P - 2)
        Mint r = 1, b = o;
        for (long long e = P - 2; e; e >>= 1, b = b * b)
            if (e & 1) r = r * b;
        return *this * r;
    }
    bool operator==(const Mint &o) const { return v == o.v; }
};

int main() {
    cout << determinant<double>({{2, 1}, {1, 3}}) << '\n';
    cout << determinant<Mint>({{0, 1}, {1, 0}}).v << '\n';  // one swap: -1
    cout << determinantMod({{4, 1}, {2, 3}}, 6) << '\n';     // det 10 = 4 (mod 6)
}
