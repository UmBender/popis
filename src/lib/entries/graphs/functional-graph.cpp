// SPDX-License-Identifier: MIT
// Title: Functional graph (successor graph)
// Description: Cycles, tail lengths and k-th successor when each vertex has one outgoing edge.
// Usage:
//   FunctionalGraph g(f);   // f[v] in [0, n) is the successor of v
//   g.cycles[c]: the vertices of cycle c, in f order
//   g.cyc[v]: the cycle v reaches; g.dist[v]: steps until it (0 on the cycle)
//   g.pos[v]: index in cycles[cyc[v]] of the first cycle vertex v reaches
//   g.jump(v, k): f applied k times to v, 0 <= k <= 1e18
// Complexity: O(n log n) build and memory, O(log n) per jump.
struct FunctionalGraph {
    vector<vector<int>> cycles;
    vector<int> cyc, dist, pos;
    vector<vector<int>> up; // up[j][v]: 2^j steps from v

    FunctionalGraph(const vector<int> &f) : cyc(f.size()), dist(f.size()), pos(f.size()), up{f} {
        int n = f.size();
        for (int j = 1; (1 << j) < n; j++) {
            up.push_back(f);
            for (int v = 0; v < n; v++) up[j][v] = up[j - 1][up[j - 1][v]];
        }
        vector<int> state(n, 0), walk; // 0 new, 1 on the current walk, 2 done
        for (int s = 0; s < n; s++) {
            walk.clear();
            int v = s;
            for (; !state[v]; v = f[v]) state[v] = 1, walk.push_back(v);
            if (state[v] == 1) { // the walk closed on itself at v
                auto first = find(walk.begin(), walk.end(), v);
                cycles.emplace_back(first, walk.end());
                for (int i = 0, len = cycles.back().size(); i < len; i++) {
                    int u = cycles.back()[i];
                    cyc[u] = cycles.size() - 1, pos[u] = i, state[u] = 2;
                }
            }
            for (auto it = walk.rbegin(); it != walk.rend(); ++it) {
                int u = *it;
                if (state[u] == 2) continue;
                cyc[u] = cyc[f[u]], pos[u] = pos[f[u]], dist[u] = dist[f[u]] + 1, state[u] = 2;
            }
        }
    }

    int jump(int v, long long k) const {
        if (k >= dist[v]) {
            const vector<int> &c = cycles[cyc[v]];
            return c[(pos[v] + (k - dist[v])) % (long long)c.size()];
        }
        for (int j = 0; k; j++, k >>= 1)
            if (k & 1) v = up[j][v];
        return v;
    }
};
