// SPDX-License-Identifier: MIT
int main() {
    WaveletMatrix wm({3, 1, 4, 1, 5, 9, 2, 6});
    cout << wm.kth(1, 6, 0) << ' ' << wm.kth(1, 6, 4) << '\n';  // 1 4 1 5 9 sorted: 1 9
    cout << wm.countLess(0, 8, 4) << '\n';                      // 3 1 1 2
    cout << wm.countEqual(0, 4, 1) << '\n';                     // two ones in 3 1 4 1
    cout << wm.prev(2, 6, 5) << ' ' << wm.next(2, 6, 6) << '\n';  // in 4 1 5 9: 4 9
}
