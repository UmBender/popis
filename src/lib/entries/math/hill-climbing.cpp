// SPDX-License-Identifier: MIT
// Title: Hill climbing
// Description: A local minimum of f over D real variables, moving to better grid neighbours.
// Usage:
//   auto p = hillClimb(f, array<double, 2>{0, 0}, 100.0, 1e-7);  // start, first step, last step
//   // f takes an array<double, D>; to maximize, return -f
// Complexity: O(3^D) evaluations per round, O(log(step / eps)) halvings; O(D) memory.
template <size_t D, class F>
array<double, D> hillClimb(F f, array<double, D> start, double step, double eps) {
    int total = 1;
    for (size_t d = 0; d < D; d++) total *= 3;
    double best = f(start);
    while (step > eps) {
        bool moved = false;
        for (int code = 1; code < total; code++) {  // base 3 digits: stay, +step, -step
            array<double, D> next = start;
            int c = code;
            for (size_t d = 0; d < D; d++, c /= 3)
                if (c % 3) next[d] += c % 3 == 1 ? step : -step;
            double value = f(next);
            if (value < best) best = value, start = next, moved = true;
        }
        if (!moved) step /= 2;
    }
    return start;
}
