// SPDX-License-Identifier: MIT
// Title: Largest rectangle
// Description: Largest area under a histogram, and largest rectangle of free cells in a grid.
// Usage:
//   HistRect a = largestRectangle(h);            // h[i] >= 0; area under the bars [a.l, a.r)
//   GridRect b = largestRectangle(grid, '.');    // rows of equal length
//   b covers the rows [b.top, b.bottom) and the columns [b.left, b.right)
//   with no positive area every field is 0
// Complexity: histogram O(n); grid O(h * w) time, O(w) memory besides the input.
struct HistRect {
    long long area;
    int l, r;
};
HistRect largestRectangle(const vector<long long> &h) {
    int n = h.size();
    HistRect best{0, 0, 0};
    vector<pair<long long, int>> open;  // (height, leftmost start), heights increasing
    for (int i = 0; i <= n; i++) {
        long long cur = i < n ? h[i] : 0;  // the final 0 closes everything
        int start = i;
        while (!open.empty() && open.back().first >= cur) {
            auto [height, l] = open.back();
            open.pop_back();
            if (height * (i - l) > best.area) best = {height * (i - l), l, i};
            start = l;
        }
        open.push_back({cur, start});
    }
    return best;
}
struct GridRect {
    long long area;
    int top, left, bottom, right;
};
GridRect largestRectangle(const vector<string> &grid, char freeCell = '.') {
    GridRect best{0, 0, 0, 0, 0};
    vector<long long> up(grid.empty() ? 0 : grid[0].size());  // free cells ending at this row
    for (int i = 0; i < (int)grid.size(); i++) {
        for (size_t j = 0; j < up.size(); j++) up[j] = grid[i][j] == freeCell ? up[j] + 1 : 0;
        HistRect row = largestRectangle(up);
        if (row.area > best.area) {
            int height = row.area / (row.r - row.l);
            best = {row.area, i + 1 - height, row.l, i + 1, row.r};
        }
    }
    return best;
}
