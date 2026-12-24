// SPDX-License-Identifier: MIT
int main() {
    // frog on stones: jumping from j to i costs (h[i] - h[j])^2 + C
    vector<long long> h{1, 2, 3, 4, 5};
    const long long C = 6;
    LiChao<long long> lc(0, 8);  // every h is in [0, 8)
    long long dp = 0;
    for (int i = 1; i < (int)h.size(); i++) {
        lc.addLine(-2 * h[i - 1], h[i - 1] * h[i - 1] + dp);
        dp = lc.query(h[i]) + h[i] * h[i] + C;
    }
    cout << dp << '\n';  // 1 -> 3 -> 5
}
