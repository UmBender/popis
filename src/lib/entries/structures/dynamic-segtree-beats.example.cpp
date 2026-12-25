// SPDX-License-Identifier: MIT
int main() {
    long long big = 1000000000000000000;
    DynamicSegtreeBeats seg(-big / 2, big / 2);
    seg.add(-10, 10, 5);
    seg.chmin(0, big / 2, 3);
    cout << seg.sum(-big / 2, big / 2) << ' ' << seg.max(-10, 10) << '\n';
    seg.chmax(5, 1000000, 2);
    cout << seg.sum(0, 1000000) << ' ' << seg.min(-10, 10) << '\n';
}
