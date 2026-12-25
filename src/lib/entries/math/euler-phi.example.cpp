// SPDX-License-Identifier: MIT
int main() {
    cout << eulerPhi(36) << ' ' << eulerPhi(1000000007) << '\n';
    vector<int> phi = phiTable(10), mu = mobiusTable(10);
    for (int i = 1; i <= 10; i++) cout << phi[i] << " \n"[i == 10];
    for (int i = 1; i <= 10; i++) cout << mu[i] << " \n"[i == 10];
}
