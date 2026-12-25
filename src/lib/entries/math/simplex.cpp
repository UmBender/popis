// SPDX-License-Identifier: MIT
// Title: Simplex
// Description: Maximizes c.x subject to A x <= b and x >= 0 (two phases, Bland's rule).
// Usage:
//   Simplex lp(a, b, c);      // a: m x n, b: m values (any sign), c: n values
//   vector<double> x;
//   double best = lp.solve(x);  // -inf: infeasible, inf: unbounded (x untouched)
// Complexity: O(m n) per pivot, few pivots in practice (exponential worst case); O(m n) memory.
struct Simplex {
    static constexpr double EPS = 1e-9;
    int m, n;
    // row i < m: var[basic[i]] + sum_j t[i][j] * var[nonbasic[j]] = t[i][n + 1]
    // row m: objective, row m + 1: phase 1; variables: x, then slacks, then the artificial one
    vector<vector<double>> t;
    vector<int> basic, nonbasic;

    Simplex(const vector<vector<double>>& a, const vector<double>& b, const vector<double>& c)
        : m((int)b.size()), n((int)c.size()), t(m + 2, vector<double>(n + 2)), basic(m),
          nonbasic(n + 1) {
        for (int i = 0; i < m; i++) {
            copy(a[i].begin(), a[i].end(), t[i].begin());
            t[i][n] = -1, t[i][n + 1] = b[i], basic[i] = n + i;
        }
        for (int j = 0; j < n; j++) t[m][j] = -c[j], nonbasic[j] = j;
        nonbasic[n] = n + m, t[m + 1][n] = 1;
    }

    void pivot(int r, int s) {  // swaps basic[r] and nonbasic[s]
        double inv = 1 / t[r][s];
        for (int i = 0; i < m + 2; i++) {
            if (i == r) continue;
            double f = t[i][s] * inv;
            for (int j = 0; j < n + 2; j++) t[i][j] -= f * t[r][j];
            t[i][s] = -f;
        }
        for (double& v : t[r]) v *= inv;
        t[r][s] = inv;
        swap(basic[r], nonbasic[s]);
    }

    bool optimize(int obj) {  // false if the objective is unbounded
        while (true) {
            int s = -1;
            for (int j = 0; j <= n; j++) {
                if (obj == m && nonbasic[j] == n + m) continue;
                if (t[obj][j] < -EPS && (s < 0 || nonbasic[j] < nonbasic[s])) s = j;
            }
            if (s < 0) return true;
            int r = -1;
            double best = 0;
            for (int i = 0; i < m; i++) {
                if (t[i][s] <= EPS) continue;
                double q = t[i][n + 1] / t[i][s];
                if (r < 0 || q < best - EPS || (q < best + EPS && basic[i] < basic[r])) r = i, best = q;
            }
            if (r < 0) return false;
            pivot(r, s);
        }
    }

    double solve(vector<double>& x) {
        Simplex w = *this;  // the tableau is spent on a copy, so solve can run again
        return w.run(x);
    }

    double run(vector<double>& x) {
        const double inf = numeric_limits<double>::infinity();
        int low = 0;
        for (int i = 1; i < m; i++)
            if (t[i][n + 1] < t[low][n + 1]) low = i;
        if (m > 0 && t[low][n + 1] < -EPS) {  // phase 1: drive the artificial variable to zero
            pivot(low, n);
            optimize(m + 1);
            if (t[m + 1][n + 1] < -EPS) return -inf;
            for (int i = 0; i < m; i++) {
                if (basic[i] != n + m) continue;
                int s = 0;
                for (int j = 1; j <= n; j++)
                    if (fabs(t[i][j]) > fabs(t[i][s])) s = j;
                pivot(i, s);
            }
        }
        if (!optimize(m)) return inf;
        x.assign(n, 0);
        for (int i = 0; i < m; i++)
            if (basic[i] < n) x[basic[i]] = t[i][n + 1];
        return t[m][n + 1];
    }
};
