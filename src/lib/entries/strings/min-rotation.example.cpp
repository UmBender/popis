// SPDX-License-Identifier: MIT
string canonical(const string &s) {
    int i = minRotation(s);
    return s.substr(i) + s.substr(0, i);
}

int main() {
    cout << "começa em " << minRotation("baabaa") << '\n';
    cout << "menor rotação: " << canonical("baabaa") << '\n';
    bool same = canonical("casa") == canonical("saca");
    cout << "casa e saca: " << (same ? "a mesma string circular" : "diferentes") << '\n';
}
