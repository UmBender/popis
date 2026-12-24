// SPDX-License-Identifier: MIT
int op(int a, int b) { return gcd(a, b); }
int e() { return 0; }

int main() {
    // gcd of a window that grows and shrinks on both sides
    MonoidDeque<int, op, e> q;
    q.pushBack(12);
    q.pushBack(18);
    q.pushFront(30);
    cout << q.query() << ' ';
    q.pushBack(9);
    cout << q.query() << ' ';
    q.popBack();
    q.popFront();
    cout << q.query() << ' ';
    q.popFront();
    cout << q.query() << ' ' << q.size() << '\n';
}
