// SPDX-License-Identifier: MIT
int main() {
    HistRect a = largestRectangle(vector<long long>{2, 1, 5, 6, 2, 3});
    cout << a.area << " [" << a.l << ", " << a.r << ")\n";
    GridRect b = largestRectangle(vector<string>{"..#.", "....", "#..."});
    cout << b.area << " [" << b.top << ", " << b.bottom << ") x [" << b.left << ", " << b.right << ")\n";
}
