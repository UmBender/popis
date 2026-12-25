// SPDX-License-Identifier: MIT
int main() {
    SubsetSum r = subsetSum({3, 5, 6});
    for (size_t s = 0; s < r.can.size(); s++)
        if (r.can[s]) cout << s << ' ';
    cout << '\n';
    for (int i : r.subsetFor(11)) cout << i << ' ';
    cout << '\n';
}
