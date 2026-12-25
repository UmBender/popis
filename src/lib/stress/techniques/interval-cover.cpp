#include "test.h"
#include "techniques/interval-cover.cpp"
using P = pair<int, int>;

// every point of the target (coordinates are integers) lies in a chosen interval
static bool covers(P target, const vector<P> &iv, const vector<int> &ids) {
    for (int x = target.first; x < target.second; x++) {
        bool hit = false;
        for (int i : ids) hit |= iv[i].first <= x && x < iv[i].second;
        if (!hit) return false;
    }
    return true;
}

// smallest covering subset, trying all of them
static int naive(P target, const vector<P> &iv) {
    int best = -1;
    for (int mask = 0; mask < 1 << iv.size(); mask++) {
        vector<int> ids;
        for (int i = 0; i < (int)iv.size(); i++)
            if (mask >> i & 1) ids.push_back(i);
        if ((best < 0 || (int)ids.size() < best) && covers(target, iv, ids)) best = ids.size();
    }
    return best;
}

int main() {
    CHECK(intervalCover<int>({3, 3}, {}) == vector<int>{});
    CHECK(intervalCover<int>({4, 2}, {{0, 9}}) == vector<int>{});
    CHECK(!intervalCover<int>({0, 1}, {}));
    CHECK(!intervalCover<int>({0, 5}, {{0, 2}, {3, 5}}));
    CHECK((intervalCover<int>({0, 4}, {{2, 4}, {0, 2}}) == vector<int>{1, 0}));
    const long long big = 1000000000000000000LL;
    CHECK((intervalCover<long long>({-big, big}, {{-big, 0}, {0, big}}) == vector<int>{0, 1}));
    for (int it = 0; it < 4000; it++) {
        vector<P> iv(test::rnd(0, 10));
        for (P &p : iv) p = {(int)test::rnd(0, 10), (int)test::rnd(0, 12)};
        P target = {(int)test::rnd(0, 5), (int)test::rnd(3, 11)};
        auto got = intervalCover(target, iv);
        CHECK_EQ(got ? (int)got->size() : -1, naive(target, iv));
        if (got) CHECK(covers(target, iv, *got));
    }
}
