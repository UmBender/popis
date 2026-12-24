// SPDX-License-Identifier: MIT
struct Mod7 {
    int v;
    Mod7(int x = 0) : v((x % 7 + 7) % 7) {}
    Mod7 operator-(Mod7 o) const { return Mod7(v - o.v); }
    Mod7 operator*(Mod7 o) const { return Mod7(v * o.v); }
    Mod7 operator/(Mod7 o) const {
        for (int i = 1; i < 7; i++)
            if (i * o.v % 7 == 1) return Mod7(v * i);
        return Mod7(0);
    }
    bool operator==(const Mod7 &o) const { return v == o.v; }
};

int main() {
    auto s = solveLinear<double>({{2, 1}, {1, 3}}, {5, 10});
    cout << s.ok << ' ' << s.rank << ' ' << s.x[0] << ' ' << s.x[1] << '\n';
    auto t = solveLinear<Mod7>({{1, 2, 3}, {2, 4, 6}}, {4, 1});  // second row = 2 * first, mod 7
    cout << t.ok << ' ' << t.rank << ' ' << t.basis.size() << '\n';
    for (Mod7 x : t.x) cout << x.v << ' ';
    cout << '\n';
    for (auto &v : t.basis) {
        for (Mod7 x : v) cout << x.v << ' ';
        cout << '\n';
    }
    cout << solveLinear<double>({{1, 1}, {1, 1}}, {1, 2}).ok << '\n';  // no solution
}
