// SPDX-License-Identifier: MIT
int mn(int x, int y) { return min(x, y); }

int main() {
    SparseTable<int, mn> st(vector<int>{5, 2, 4, 7, 1, 3});
    cout << st.query(0, 3) << ' ' << st.query(2, 4) << ' ' << st.query(1, 6) << '\n';
}
