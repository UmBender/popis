// SPDX-License-Identifier: MIT
template <int B = 30> struct XorTrie {
    static_assert(B >= 1 && B <= 63);
    struct Node {
        int ch[2] = {0, 0}, cnt = 0;  // child 0 means none: the root is nobody's child
    };
    vector<Node> t = vector<Node>(1);
    int count(int u) const { return u ? t[u].cnt : 0; }
    int size() const { return t[0].cnt; }
    void insert(long long x) {
        int u = 0;
        t[u].cnt++;
        for (int b = B - 1; b >= 0; b--) {
            int c = x >> b & 1;
            if (!t[u].ch[c]) t[u].ch[c] = (int)t.size(), t.emplace_back();
            u = t[u].ch[c];
            t[u].cnt++;
        }
    }
    bool erase(long long x) {
        int u = 0;
        for (int b = B - 1; b >= 0; b--)
            if (!count(u = t[u].ch[x >> b & 1])) return false;
        u = 0;
        t[u].cnt--;
        for (int b = B - 1; b >= 0; b--) u = t[u].ch[x >> b & 1], t[u].cnt--;
        return true;
    }
    // k-th smallest (from 0) value of x ^ y over the stored y
    long long kth(long long x, int k) const {
        long long r = 0;
        for (int b = B - 1, u = 0; b >= 0; b--) {
            int c = x >> b & 1, same = t[u].ch[c];
            if (k < count(same))
                u = same;
            else
                k -= count(same), u = t[u].ch[c ^ 1], r |= 1LL << b;
        }
        return r;
    }
    long long minXor(long long x) const { return kth(x, 0); }
    long long maxXor(long long x) const { return kth(x, size() - 1); }
    // how many stored values have x ^ value < y
    int countLess(long long x, long long y) const {
        if (y >> B) return size();
        int r = 0;
        for (int b = B - 1, u = 0; b >= 0; b--) {
            int c = x >> b & 1;
            if (y >> b & 1) r += count(t[u].ch[c]), c ^= 1;
            if (!(u = t[u].ch[c])) break;
        }
        return r;
    }
};
