// SPDX-License-Identifier: MIT
// Title: Minimum rotation
// Description: Start of the lexicographically smallest rotation of a string.
// Usage:
//   int i = minRotation(s);           // smallest such i; 0 for an empty s
//   s.substr(i) + s.substr(0, i);     // the canonical form of the circular string
// Complexity: O(n) time, O(1) memory.
int minRotation(const string &s) {
    int n = (int)s.size(), i = 0, j = 1, k = 0;
    // i and j are the candidate starts, k how many letters of both rotations agree
    while (i < n && j < n && k < n) {
        char a = s[(i + k) % n], b = s[(j + k) % n];
        if (a == b) {
            k++;
            continue;
        }
        // no start in the k + 1 positions of the losing side can be the smallest
        if (a > b)
            i += k + 1;
        else
            j += k + 1;
        if (i == j) j++;
        k = 0;
    }
    return min(i, j);
}
