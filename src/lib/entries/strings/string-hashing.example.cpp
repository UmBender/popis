// SPDX-License-Identifier: MIT
int main() {
    StringHash h("abracadabra");
    cout << (h.get(0, 4) == h.get(7, 11) ? "iguais" : "diferentes") << '\n';
    cout << "maior prefixo comum em 0 e 7: " << lcpLength(h, 0, h, 7) << '\n';

    StringHash other("cadabra");
    cout << (h.get(4, 11) == other.get(0, 7) ? "sufixo encontrado" : "outro texto") << '\n';
}
