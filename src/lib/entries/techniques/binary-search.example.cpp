// SPDX-License-Identifier: MIT
int main() {
    vector<int> a{1, 3, 5, 7, 9, 11};
    cout << firstTrue(0, (int)a.size(), [&](int i) { return a[i] >= 7; }) << '\n';

    // smallest ship capacity that moves every package, in order, within 3 days
    vector<int> w{3, 2, 2, 4, 1, 4};
    auto fits = [&](int cap) {
        int days = 1, load = 0;
        for (int x : w) {
            if (load + x > cap) days++, load = 0;
            load += x;
        }
        return days <= 3;
    };
    int lo = *max_element(w.begin(), w.end()), hi = accumulate(w.begin(), w.end(), 0);
    cout << firstTrue(lo, hi, fits) << '\n';
}
