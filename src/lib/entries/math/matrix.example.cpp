// SPDX-License-Identifier: MIT
struct Mint {
    long long v;
    Mint(long long x = 0) : v(x % 1000000007) {}
    Mint &operator+=(Mint o) { return *this = Mint(v + o.v); }
    Mint operator*(Mint o) const { return Mint(v * o.v); }
    bool operator==(const Mint &o) const { return v == o.v; }
};

int main() {
    Matrix<Mint> f({{1, 1}, {1, 0}});  // f^n = [[F(n+1), F(n)], [F(n), F(n-1)]]
    cout << f.pow(10)[0][1].v << '\n';
    cout << f.pow(1000000000000000000LL)[0][1].v << '\n';
}
