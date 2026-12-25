// SPDX-License-Identifier: MIT
// Sum and maximum of an int array, 8 values per register with AVX2.
#pragma GCC optimize("O3,unroll-loops")
#pragma GCC target("avx2")
#include <immintrin.h>

long long simdSum(const int *a, int n) {
    __m256i acc = _mm256_setzero_si256();  // four 64-bit lanes, so it never overflows
    int i = 0;
    for (; i + 4 <= n; i += 4) {
        __m128i four = _mm_loadu_si128((const __m128i *)(a + i));
        acc = _mm256_add_epi64(acc, _mm256_cvtepi32_epi64(four));
    }
    long long lane[4];
    _mm256_storeu_si256((__m256i *)lane, acc);
    long long sum = lane[0] + lane[1] + lane[2] + lane[3];
    for (; i < n; i++) sum += a[i];
    return sum;
}

int simdMax(const int *a, int n) {
    __m256i acc = _mm256_set1_epi32(INT_MIN);
    int i = 0;
    for (; i + 8 <= n; i += 8)
        acc = _mm256_max_epi32(acc, _mm256_loadu_si256((const __m256i *)(a + i)));
    int lane[8];
    _mm256_storeu_si256((__m256i *)lane, acc);
    int best = *max_element(lane, lane + 8);
    for (; i < n; i++) best = max(best, a[i]);
    return best;
}
