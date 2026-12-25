// SPDX-License-Identifier: MIT
int main() {
    string s = "mississippi";
    long long squares = 0;
    for (const Run &run : stringRuns(s)) {
        int len = run.r - run.l;
        cout << s.substr(run.l, len) << " em [" << run.l << ", " << run.r << "), período " << run.p
             << '\n';
        // squares of length 2kp inside the run, one per start
        for (int size = 2 * run.p; size <= len; size += 2 * run.p) squares += len - size + 1;
    }
    cout << "ocorrências de quadrados: " << squares << '\n';
}
