// SPDX-License-Identifier: MIT
int main() {
    TwoSat ts(3);
    ts.either(0, true, 1, true);
    ts.implies(0, true, 2, true);
    ts.mustBe(2, false);
    if (ts.solve())
        for (int i = 0; i < 3; i++) cout << "x" << i << " = " << ts.value[i] << '\n';
    ts.mustBe(1, false);
    cout << (ts.solve() ? "satisfazível" : "insatisfazível") << '\n';
}
