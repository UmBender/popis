#include "test.h"
#include "techniques/largest-rectangle.cpp"
using ll = long long;

static void checkHist(const vector<ll> &h) {
    ll want = 0;
    for (size_t l = 0; l < h.size(); l++) {
        ll low = h[l];
        for (size_t r = l; r < h.size(); r++) low = min(low, h[r]), want = max(want, low * ll(r - l + 1));
    }
    HistRect got = largestRectangle(h);
    CHECK_EQ(got.area, want);
    if (!want) return CHECK(got.l == 0 && got.r == 0);
    CHECK(0 <= got.l && got.l < got.r && got.r <= (int)h.size());
    CHECK_EQ(*min_element(h.begin() + got.l, h.begin() + got.r) * (got.r - got.l), want);
}

static bool allFree(const vector<string> &g, int top, int left, int bottom, int right, char c) {
    for (int i = top; i < bottom; i++)
        for (int j = left; j < right; j++)
            if (g[i][j] != c) return false;
    return true;
}

static void checkGrid(const vector<string> &g, char c) {
    int h = g.size(), w = h ? g[0].size() : 0;
    ll want = 0;
    for (int t = 0; t < h; t++)
        for (int b = t + 1; b <= h; b++)
            for (int l = 0; l < w; l++)
                for (int r = l + 1; r <= w; r++)
                    if (allFree(g, t, l, b, r, c)) want = max(want, ll(b - t) * (r - l));
    GridRect got = largestRectangle(g, c);
    CHECK_EQ(got.area, want);
    if (!want) return CHECK(!got.top && !got.left && !got.bottom && !got.right);
    CHECK(0 <= got.top && got.top < got.bottom && got.bottom <= h);
    CHECK(0 <= got.left && got.left < got.right && got.right <= w);
    CHECK_EQ(ll(got.bottom - got.top) * (got.right - got.left), want);
    CHECK(allFree(g, got.top, got.left, got.bottom, got.right, c));
}

int main() {
    checkHist({});
    checkHist({0});
    checkHist({7});
    checkHist({0, 0, 0});
    checkHist({3, 3, 3});
    checkHist({1000000000000LL, 1000000000000LL});
    checkGrid({}, '.');
    checkGrid({""}, '.');
    checkGrid({"#"}, '.');
    checkGrid({"."}, '.');
    CHECK_EQ(largestRectangle(vector<string>{"..", ".."}).area, 4LL);
    for (int it = 0; it < 5000; it++) checkHist(test::rndVec<ll>(test::rnd(0, 12), 0, test::rnd(0, 8)));
    for (int it = 0; it < 3000; it++) {
        int h = test::rnd(0, 6), w = test::rnd(0, 6), walls = test::rnd(0, 5);
        vector<string> g(h, string(w, '.'));
        for (string &row : g)
            for (char &cell : row)
                if (test::rnd(0, 9) < walls) cell = '#';
        checkGrid(g, test::rnd(0, 4) ? '.' : '#');
    }
}
