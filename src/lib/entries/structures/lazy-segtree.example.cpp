// SPDX-License-Identifier: MIT
struct Node {
    long long sum, len;
};
Node op(Node x, Node y) { return {x.sum + y.sum, x.len + y.len}; }
Node e() { return {0, 0}; }
Node mapping(long long f, Node x) { return {x.sum + f * x.len, x.len}; }
long long compose(long long f, long long g) { return f + g; }
long long id() { return 0; }

int main() {
    vector<Node> init;
    for (long long x : {3, 1, 4, 1, 5}) init.push_back({x, 1});
    LazySegtree<Node, op, e, long long, mapping, compose, id> seg(init);
    cout << seg.query(0, 3).sum << '\n';
    seg.apply(1, 4, 10);
    cout << seg.query(0, 3).sum << ' ' << seg.all().sum << '\n';
}
