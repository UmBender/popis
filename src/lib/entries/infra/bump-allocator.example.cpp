// SPDX-License-Identifier: MIT
struct Node {
    int value;
    SmallPtr<Node> next;
};

int main() {
    set<int, less<int>, BumpAllocator<int>> seen;
    for (int x : {5, 1, 4, 1, 5}) seen.insert(x);
    SmallPtr<Node> head;
    for (int x : seen) head = new (bumpAlloc(sizeof(Node), alignof(Node))) Node{x, head};
    for (SmallPtr<Node> p = head; p; p = p->next) cout << p->value << ' ';
    cout << '\n' << sizeof(Node) << '\n';
}
