// SPDX-License-Identifier: MIT
// Bump allocation in a static block: memory is handed out in order and never freed.
constexpr size_t BUMP_BYTES = 1 << 26;
alignas(64) char bumpBlock[BUMP_BYTES];
size_t bumpUsed = 0;

void *bumpAlloc(size_t bytes, size_t align) {  // align is a power of two
    uintptr_t base = (uintptr_t)bumpBlock;
    size_t start = ((base + bumpUsed + align - 1) & ~(uintptr_t)(align - 1)) - base;
    if (start > BUMP_BYTES || bytes > BUMP_BYTES - start) throw bad_alloc();
    bumpUsed = start + bytes;
    return bumpBlock + start;
}

template <class T> struct BumpAllocator {
    using value_type = T;
    BumpAllocator() = default;
    template <class U> BumpAllocator(const BumpAllocator<U> &) {}
    T *allocate(size_t n) {
        if (n > BUMP_BYTES / sizeof(T)) throw bad_alloc();
        return (T *)bumpAlloc(n * sizeof(T), alignof(T));
    }
    void deallocate(T *, size_t) {}
    template <class U> bool operator==(const BumpAllocator<U> &) const { return true; }
};

// A 32-bit pointer into the block: the offset plus one, with 0 for null.
template <class T> struct SmallPtr {
    uint32_t at;
    SmallPtr(T *p = nullptr) : at(p ? uint32_t((char *)p - bumpBlock) + 1 : 0) {}
    T &operator*() const { return *(T *)(bumpBlock + at - 1); }
    T *operator->() const { return &**this; }
    explicit operator bool() const { return at != 0; }
};
