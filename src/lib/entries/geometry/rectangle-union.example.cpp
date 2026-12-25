// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<pair<P, P>> rs{{{0, 0}, {4, 3}}, {{2, 1}, {6, 5}}};
    cout << (long long)rectangleUnionArea(rs) << '\n';
    rs.push_back({{7, 0}, {7, 9}});  // empty: zero width
    rs.push_back(rs[0]);             // a repeated rectangle
    cout << (long long)rectangleUnionArea(rs) << '\n';
}
