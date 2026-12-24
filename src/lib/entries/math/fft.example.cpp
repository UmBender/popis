// SPDX-License-Identifier: MIT
int main() {
    for (double c : fftConv({1, 2, 3}, {4, 5})) cout << llround(c) << ' ';
    cout << '\n';
    for (double c : fftConv({0.5, 0.5}, {0.5, 0.5})) cout << c << ' ';  // two coin tosses
    cout << '\n';
}
