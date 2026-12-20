// Inputs of the copy-guard tests (ADR-T145-1).

/** The KACTL Dinic (CC0) with every identifier renamed. */
export const RENAMED_DINIC = `
struct MaxFlow {
  struct Arc {
    int dest, back;
    ll cap, orig;
    ll used() { return max(orig - cap, 0LL); }
  };
  vi depth, iter, order;
  vector<vector<Arc>> graph;
  MaxFlow(int size) : depth(size), iter(size), order(size), graph(size) {}
  void link(int from, int to, ll w, ll back_w = 0) {
    graph[from].push_back({to, sz(graph[to]), w, w});
    graph[to].push_back({from, sz(graph[from]) - 1, back_w, back_w});
  }
  ll augment(int node, int sink, ll limit) {
    if (node == sink || !limit) return limit;
    for (int& k = iter[node]; k < sz(graph[node]); k++) {
      Arc& arc = graph[node][k];
      if (depth[arc.dest] == depth[node] + 1)
        if (ll sent = augment(arc.dest, sink, min(limit, arc.cap))) {
          arc.cap -= sent, graph[arc.dest][arc.back].cap += sent;
          return sent;
        }
    }
    return 0;
  }
  ll solve(int source, int sink) {
    ll total = 0; order[0] = source;
    rep(bit,0,31) do {
      depth = iter = vi(sz(order));
      int head = 0, tail = depth[source] = 1;
      while (head < tail && !depth[sink]) {
        int node = order[head++];
        for (Arc arc : graph[node])
          if (!depth[arc.dest] && arc.cap >> (30 - bit))
            order[tail++] = arc.dest, depth[arc.dest] = depth[node] + 1;
      }
      while (ll sent = augment(source, sink, LLONG_MAX)) total += sent;
    } while (depth[sink]);
    return total;
  }
  bool reachable(int node) { return depth[node] != 0; }
};
`;

/** The same algorithm written another way: flat arc list, arcs paired by xor. */
export const OTHER_DINIC = `
template <class T> class Dinic {
  static constexpr T INF = numeric_limits<T>::max();
  int n;
  vector<int> head, nxt, to;
  vector<T> residual;
  public:
  explicit Dinic(int nodes) : n(nodes), head(nodes, -1) {}
  void add(int u, int v, T c) {
    for (auto [a, b, w] : {tuple{u, v, c}, tuple{v, u, T{0}}}) {
      to.push_back(b);
      residual.push_back(w);
      nxt.push_back(head[a]);
      head[a] = int(to.size()) - 1;
    }
  }
  T run(int s, int t) {
    T answer{};
    vector<int> dist, cur;
    auto layered = [&] {
      dist.assign(n, -1);
      dist[t] = 0;
      deque<int> pending{t};
      for (; !pending.empty(); pending.pop_front()) {
        int x = pending.front();
        for (int e = head[x]; ~e; e = nxt[e]) {
          if (residual[e ^ 1] == 0 || dist[to[e]] >= 0) continue;
          dist[to[e]] = dist[x] + 1;
          pending.push_back(to[e]);
        }
      }
      return dist[s] >= 0;
    };
    auto push = [&](auto&& self, int x, T budget) -> T {
      if (x == t) return budget;
      T spent{};
      for (int& e = cur[x]; ~e && spent < budget; e = nxt[e]) {
        const int y = to[e];
        if (residual[e] == 0 || dist[y] + 1 != dist[x]) continue;
        const T got = self(self, y, min(budget - spent, residual[e]));
        residual[e] -= got;
        residual[e ^ 1] += got;
        spent += got;
        if (spent == budget) break;
      }
      return spent;
    };
    while (layered()) {
      cur = head;
      answer += push(push, s, INF);
    }
    return answer;
  }
};
`;

/** A common passage, shorter than the minimum that counts. */
export const BFS_LOOP = `
for (int v : g[u]) {
  if (dist[v] != -1) continue;
  dist[v] = dist[u] + 1;
  q.push(v);
}
`;
