// SPDX-License-Identifier: MIT
// Title: Polynomial arithmetic
// Description: Evaluation, sum, direct product, derivative, integral and division over a field.
// Usage:
//   Polynomial<double> p({2, -3, 1});     // x^2 - 3x + 2: a[i] multiplies x^i
//   p.eval(x); p + q; p * q; p.derivative(); p.integral();
//   auto [quot, rest] = p.divRoot(r);     // p = quot * (x - r) + rest
//   auto [d, m] = p.divmod(q);            // p = d * q + m, q != 0, deg m < deg q
// Complexity: eval, derivative, integral, divRoot O(n); product and divmod O(n m).
template <class T> struct Polynomial {
    vector<T> a;  // a[i] multiplies x^i; empty = zero polynomial
    Polynomial(vector<T> c = {}) : a(move(c)) {
        while (!a.empty() && a.back() == T(0)) a.pop_back();
    }
    T eval(T x) const {
        T r = 0;
        for (int i = (int)a.size() - 1; i >= 0; i--) r = r * x + a[i];
        return r;
    }
    Polynomial operator+(const Polynomial& o) const {
        vector<T> c(max(a.size(), o.a.size()), T(0));
        for (size_t i = 0; i < a.size(); i++) c[i] = c[i] + a[i];
        for (size_t i = 0; i < o.a.size(); i++) c[i] = c[i] + o.a[i];
        return c;
    }
    Polynomial operator*(const Polynomial& o) const {
        if (a.empty() || o.a.empty()) return {};
        vector<T> c(a.size() + o.a.size() - 1, T(0));
        for (size_t i = 0; i < a.size(); i++)
            for (size_t j = 0; j < o.a.size(); j++) c[i + j] = c[i + j] + a[i] * o.a[j];
        return c;
    }
    Polynomial derivative() const {
        vector<T> c;
        for (size_t i = 1; i < a.size(); i++) c.push_back(a[i] * T((int)i));
        return c;
    }
    Polynomial integral() const {  // constant term 0
        vector<T> c(a.size() + 1, T(0));
        for (size_t i = 0; i < a.size(); i++) c[i + 1] = a[i] / T((int)i + 1);
        return c;
    }
    pair<Polynomial, T> divRoot(T r) const {
        if (a.empty()) return {Polynomial(), T(0)};
        vector<T> c(a.size() - 1, T(0));
        T carry = a.back();
        for (int i = (int)a.size() - 2; i >= 0; i--) {
            c[i] = carry;
            carry = a[i] + carry * r;
        }
        return {Polynomial(c), carry};
    }
    pair<Polynomial, Polynomial> divmod(const Polynomial& q) const {
        if (a.size() < q.a.size()) return {Polynomial(), *this};
        int m = (int)q.a.size();
        vector<T> rest = a, quot(a.size() - m + 1, T(0));
        for (int i = (int)quot.size() - 1; i >= 0; i--) {
            quot[i] = rest[i + m - 1] / q.a.back();
            for (int j = 0; j < m; j++) rest[i + j] = rest[i + j] - quot[i] * q.a[j];
        }
        rest.resize(m - 1);  // the higher terms were cancelled
        return {Polynomial(quot), Polynomial(rest)};
    }
};
