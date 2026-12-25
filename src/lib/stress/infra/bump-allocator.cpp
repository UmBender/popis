#include "test.h"
#include "infra/bump-allocator.cpp"

struct alignas(32) Wide {
    char bytes[32];
};

int main() {
    // blocks are aligned, inside the block and never overlap
    char *end = bumpBlock;
    for (int it = 0; it < 2000; it++) {
        size_t align = size_t(1) << test::rnd(0, 6), bytes = test::rnd(0, 100);
        char *p = (char *)bumpAlloc(bytes, align);
        CHECK_EQ((uintptr_t)p % align, (uintptr_t)0);
        CHECK(p >= end && p + bytes <= bumpBlock + BUMP_BYTES);
        memset(p, 0xAB, bytes);
        end = p + bytes;
    }
    Wide *wide = BumpAllocator<Wide>().allocate(3);
    CHECK_EQ((uintptr_t)wide % 32, (uintptr_t)0);

    for (int it = 0; it < 100; it++) {
        set<int, less<int>, BumpAllocator<int>> mine;
        set<int> plain;
        map<int, long long, less<int>, BumpAllocator<pair<const int, long long>>> table;
        map<int, long long> reference;
        vector<long long, BumpAllocator<long long>> items;
        for (int op = 0; op < 200; op++) {
            int key = (int)test::rnd(-30, 30);
            long long value = test::rnd(LLONG_MIN / 1000, LLONG_MAX / 1000);
            if (test::rnd(0, 2) == 0) {
                CHECK_EQ(mine.erase(key), plain.erase(key));
                CHECK_EQ(table.erase(key), reference.erase(key));
            } else {
                CHECK_EQ(mine.insert(key).second, plain.insert(key).second);
                table[key] += value, reference[key] += value;
                items.push_back(value);
                CHECK_EQ(items.back(), value);
            }
            CHECK_EQ(mine.size(), plain.size());
        }
        CHECK(equal(mine.begin(), mine.end(), plain.begin(), plain.end()));
        CHECK(equal(table.begin(), table.end(), reference.begin(), reference.end()));
    }

    // SmallPtr is 4 bytes and reaches the same object
    CHECK_EQ(sizeof(SmallPtr<Wide>), (size_t)4);
    CHECK(!SmallPtr<int>());
    CHECK(!SmallPtr<int>(nullptr));
    int *first = (int *)(void *)bumpBlock;
    CHECK(bool(SmallPtr<int>(first)));
    CHECK(&*SmallPtr<int>(first) == first);
    for (int it = 0; it < 1000; it++) {
        auto *p = BumpAllocator<pair<int, int>>().allocate(1);
        *p = {(int)test::rnd(0, 1000), it};
        SmallPtr<pair<int, int>> small = p;
        CHECK(&*small == p);
        CHECK_EQ(small->second, it);
    }

    // the limit of the block: the rest fits exactly, one byte more does not
    auto throws = [](auto f) {
        try {
            f();
        } catch (const bad_alloc &) {
            return true;
        }
        return false;
    };
    CHECK(throws([] { bumpAlloc(BUMP_BYTES, 1); }));
    CHECK(throws([] { BumpAllocator<long long>().allocate(SIZE_MAX / 4); }));
    size_t rest = BUMP_BYTES - bumpUsed;
    CHECK(throws([&] { bumpAlloc(rest + 1, 1); }));
    char *last = (char *)bumpAlloc(rest, 1);
    CHECK(last + rest == bumpBlock + BUMP_BYTES);
    CHECK(throws([] { bumpAlloc(1, 1); }));
}
