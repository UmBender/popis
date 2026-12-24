#include "test.h"
#include "structures/dsu-potential.cpp"

// differences from u to every vertex reachable through the accepted constraints
template <bool XOR> map<int, long long> flood(const vector<vector<pair<int, long long>>> &adj, int u) {
    map<int, long long> dist{{u, 0}};
    vector<int> queue{u};
    for (size_t h = 0; h < queue.size(); h++) {
        int x = queue[h];
        for (auto [y, w] : adj[x])
            if (!dist.count(y)) dist[y] = XOR ? dist[x] ^ w : dist[x] + w, queue.push_back(y);
    }
    return dist;
}

template <bool XOR> void run() {
    for (int it = 0; it < 500; it++) {
        int n = it < 20 ? 1 : (int)test::rnd(1, 12);
        PotentialDsu<XOR> dsu(n);
        vector<vector<pair<int, long long>>> adj(n);
        vector<long long> a(n);  // hidden values, so many constraints are coherent
        for (auto &x : a) x = test::rnd(0, 7);
        for (int q = 0; q < 80; q++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            long long w = XOR ? a[u] ^ a[v] : a[v] - a[u];
            if (test::rnd(0, 2) == 0) w = test::rnd(XOR ? 0 : -9, 9);
            auto dist = flood<XOR>(adj, u);
            if (test::rnd(0, 1)) {
                bool ok = !dist.count(v) || dist[v] == w;
                CHECK_EQ(dsu.unite(u, v, w), ok);
                if (ok) {
                    adj[u].push_back({v, w});
                    adj[v].push_back({u, XOR ? w : -w});
                }
            }
            dist = flood<XOR>(adj, u);
            auto got = dsu.diff(u, v);
            CHECK_EQ(got.has_value(), dist.count(v) > 0);
            if (got) CHECK_EQ(*got, dist[v]);
            CHECK_EQ(dsu.find(u) == dsu.find(v), dist.count(v) > 0);
        }
    }
}

int main() {
    run<false>();
    run<true>();
}
