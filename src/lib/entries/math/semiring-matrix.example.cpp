// SPDX-License-Identifier: MIT
constexpr long long INF = LLONG_MAX;
long long lower(long long a, long long b) { return min(a, b); }
long long higher(long long a, long long b) { return max(a, b); }
long long plusMin(long long a, long long b) { return a == INF || b == INF ? INF : a + b; }
long long plusMax(long long a, long long b) { return a == -INF || b == -INF ? -INF : a + b; }
int either(int a, int b) { return a | b; }
int both(int a, int b) { return a & b; }

int main() {
    // edges 0->1 (4), 1->2 (1), 2->0 (2), 1->0 (7): walks with exactly 7 edges, from 0 to 1
    SemiringMatrix<long long, lower, plusMin, INF, 0LL> shortest(3, 3);
    SemiringMatrix<long long, higher, plusMax, -INF, 0LL> longest(3, 3);
    SemiringMatrix<int, either, both, 0, 1> reach(3, 3);
    for (auto [u, v, w] : {array{0, 1, 4}, array{1, 2, 1}, array{2, 0, 2}, array{1, 0, 7}}) {
        shortest[u][v] = longest[u][v] = w;
        reach[u][v] = 1;
    }
    cout << shortest.pow(7)[0][1] << ' ' << longest.pow(7)[0][1] << '\n';
    cout << reach.pow(2)[0][0] << reach.pow(2)[0][1] << '\n';
}
