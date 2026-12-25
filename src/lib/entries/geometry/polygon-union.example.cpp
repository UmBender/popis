// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<vector<P>> ps{
        {{0, 0}, {4, 0}, {4, 4}, {0, 4}},  // square of area 16
        {{2, 2}, {6, 2}, {6, 6}, {2, 6}},  // shares a 2 x 2 corner with it
    };
    cout << polygonUnionArea(ps) << '\n';
}
