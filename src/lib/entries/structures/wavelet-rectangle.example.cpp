// SPDX-License-Identifier: MIT
int main() {
    // values 3 1 4 1 5, weights 10 20 30 40 50
    WaveletRectangle wr({3, 1, 4, 1, 5}, {10, 20, 30, 40, 50});
    cout << wr.sum(0, 5, 1, 4) << '\n';  // values 3 1 1: 70
    wr.add(1, 5);
    cout << wr.sum(0, 3, 1, 4) << '\n';  // positions 0 and 1: 35
    cout << wr.sum(2, 5, 4, 6) << '\n';  // values 4 and 5: 80
}
