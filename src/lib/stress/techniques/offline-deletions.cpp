#include "test.h"
#include "structures/dsu-rollback.cpp"
#include "techniques/offline-deletions.cpp"

using Edge = pair<int, int>;

void check(int n, const vector<pair<char, Edge>> &events) {
    int q = (int)events.size();
    vector<int> got(q, -1), want(q, -1);
    DsuRollback dsu(n);
    vector<int> marks;
    int last = -1;
    long long adds = 0;
    offlineDeletions(
        events,
        [&](Edge e) {
            adds++;
            marks.push_back(dsu.snapshot());
            dsu.unite(e.first, e.second);
        },
        [&] {
            CHECK(!marks.empty());
            dsu.rollback(marks.back());
            marks.pop_back();
        },
        [&](int i) {
            CHECK(i > last && events[i].first == '?');
            last = i;
            got[i] = dsu.same(events[i].second.first, events[i].second.second);
        });
    CHECK(marks.empty());
    CHECK_EQ(dsu.count(), n);
    CHECK(adds <= 2LL * q * (__lg(max(q, 1)) + 1));

    // one BFS per query over the edges present
    map<Edge, int> present;
    for (int i = 0; i < q; i++) {
        auto [type, e] = events[i];
        if (type == '+') present[e]++;
        if (type == '-' && present[e] > 0) present[e]--;
        if (type != '?') continue;
        vector<int> seen(n, 0), queue = {e.first};
        seen[e.first] = 1;
        for (size_t h = 0; h < queue.size(); h++)
            for (auto &[edge, copies] : present) {
                if (!copies) continue;
                int u = queue[h];
                int v = edge.first == u ? edge.second : edge.second == u ? edge.first : -1;
                if (v >= 0 && !seen[v]) seen[v] = 1, queue.push_back(v);
            }
        want[i] = seen[e.second];
    }
    CHECK(got == want);
}

int main() {
    check(1, {});
    check(2, {{'?', {0, 1}}, {'-', {0, 1}}, {'?', {1, 1}}});
    // two copies: one removal leaves the edge
    check(2, {{'+', {0, 1}}, {'+', {0, 1}}, {'-', {0, 1}}, {'?', {0, 1}}, {'-', {0, 1}}, {'?', {0, 1}}});

    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(1, 7), q = (int)test::rnd(1, it % 20 ? 30 : 300);
        vector<pair<char, Edge>> events;
        for (int i = 0; i < q; i++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            char type = "++--??"[test::rnd(0, 5)];
            events.push_back({type, {u, v}});
        }
        check(n, events);
    }
}
