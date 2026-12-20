// SPDX-License-Identifier: MIT
int main() {
    string source(istreambuf_iterator<char>(cin), {});
    cout << fileHash(source) << '\n';
}
