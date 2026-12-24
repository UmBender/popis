#include "test.h"
#include "math/fft.cpp"

void compare(const vector<double> &a, const vector<double> &b, double eps) {
    auto got = fftConv(a, b);
    if (a.empty() || b.empty()) {
        CHECK(got.empty());
        return;
    }
    vector<double> want(a.size() + b.size() - 1, 0);
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = 0; j < b.size(); j++) want[i + j] += a[i] * b[j];
    CHECK_EQ(got.size(), want.size());
    for (size_t i = 0; i < want.size(); i++) CHECK(fabs(got[i] - want[i]) <= eps);
}

int main() {
    compare({}, {}, 0);
    compare({}, {1}, 0);
    compare({1, 2}, {}, 0);
    compare({3}, {-4}, 1e-9);
    for (int n = 1; n <= 20; n++)
        for (int m = 1; m <= 20; m++) {
            vector<double> a(n), b(m);
            for (double &x : a) x = (double)test::rnd(-1000, 1000);
            for (double &x : b) x = (double)test::rnd(-1000, 1000);
            compare(a, b, 1e-6);
        }
    for (int it = 0; it < 200; it++) {
        vector<double> a(test::rnd(1, 600)), b(test::rnd(1, 600));
        for (double &x : a) x = test::rndReal(-1, 1);
        for (double &x : b) x = test::rndReal(-1, 1);
        compare(a, b, 1e-9);
    }
    // integers: rounding is exact for large values, on the naive product and near 1e14
    for (int it = 0; it < 3; it++) {
        vector<double> a(3000), b(2000);
        for (double &x : a) x = (double)test::rnd(0, 100000);
        for (double &x : b) x = (double)test::rnd(0, 100000);
        compare(a, b, 0.4);
    }
    {
        int n = 1 << 17;
        long long v = 27000;  // n v^2 is about 0.96e14
        auto c = fftConv(vector<double>(n, (double)v), vector<double>(n, (double)v));
        for (int i = 0; i < 2 * n - 1; i++) CHECK_EQ(llround(c[i]), min(i + 1, 2 * n - 1 - i) * v * v);
    }
    {  // the inverse undoes the transform
        for (int n = 1; n <= 1024; n *= 2) {
            vector<complex<double>> a(n);
            for (auto &x : a) x = {test::rndReal(-1, 1), test::rndReal(-1, 1)};
            auto b = a;
            fft(b, false), fft(b, true);
            for (int i = 0; i < n; i++) CHECK(abs(a[i] - b[i]) < 1e-12);
        }
    }
}
