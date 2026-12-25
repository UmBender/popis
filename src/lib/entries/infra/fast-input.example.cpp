// SPDX-License-Identifier: MIT
int main() {
    FastInput in;
    long long n = in.readInt(), sum = 0;
    while (n--) sum += in.readInt();
    cout << sum << '\n';
    while (!in.done()) cout << in.readWord() << '\n';
}
