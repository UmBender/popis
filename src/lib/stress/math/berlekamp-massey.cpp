#include "test.h"
#include "math/modint.cpp"
#include "math/berlekamp-massey.cpp"

// brute force: is there any c of order L? Gaussian elimination on the equations of s[L..n-1]
template <class Mint> bool solvable(const vector<Mint>& s, int L) {
    vector<vector<Mint>> rows;
    for (int i = L; i < (int)s.size(); i++) {
        vector<Mint> row;
        for (int j = 0; j < L; j++) row.push_back(s[i - 1 - j]);
        row.push_back(s[i]);
        rows.push_back(row);
    }
    int rank = 0, m = (int)rows.size();
    for (int col = 0; col < L && rank < m; col++) {
        int pivot = rank;
        while (pivot < m && rows[pivot][col] == Mint(0)) pivot++;
        if (pivot == m) continue;
        swap(rows[pivot], rows[rank]);
        for (int r = rank + 1; r < m; r++) {
            Mint f = rows[r][col] / rows[rank][col];
            for (int c = col; c <= L; c++) rows[r][c] -= f * rows[rank][c];
        }
        rank++;
    }
    for (int r = rank; r < m; r++)
        if (!(rows[r][L] == Mint(0))) return false;
    return true;
}

template <class Mint> void verify(const vector<Mint>& s) {
    auto c = berlekampMassey(s);
    int L = 0;
    while (!solvable(s, L)) L++;
    CHECK_EQ((int)c.size(), L);
    for (int i = L; i < (int)s.size(); i++) {
        Mint next = 0;
        for (int j = 0; j < L; j++) next += c[j] * s[i - 1 - j];
        CHECK_EQ(next, s[i]);
    }
}

template <class Mint> void check(int iterations) {
    int p = Mint::mod();
    for (int it = 0; it < iterations; it++) {
        int order = (int)test::rnd(0, 6), n = (int)test::rnd(0, 2 * order + 4);
        vector<Mint> c(order), s(n);
        for (auto& x : c) x = test::rnd(0, 2) ? test::rnd(0, p - 1) : 0;
        int zeros = test::rnd(0, 2) ? 0 : (int)test::rnd(0, n);  // zeros at the start
        for (int i = 0; i < n; i++) {
            if (i < zeros) continue;
            if (i < order || it % 4 == 0) s[i] = test::rnd(0, p - 1);  // every 4th: no recurrence
            else
                for (int j = 0; j < order; j++) s[i] += c[j] * s[i - 1 - j];
        }
        verify(s);
    }
}

int main() {
    using Mint = ModInt<998244353>;
    CHECK(berlekampMassey(vector<Mint>{}).empty());
    CHECK(berlekampMassey(vector<Mint>(5)).empty());
    verify(vector<Mint>{7});
    verify(vector<Mint>{0, 0, 0, 1});
    verify(vector<Mint>(10, 3));
    check<ModInt<2>>(3000);
    check<ModInt<5>>(3000);
    check<Mint>(3000);
    check<ModInt<2147483647>>(500);
}
