// SPDX-License-Identifier: MIT
ConcatHash hashOf(const string &s) {
    ConcatHash out;
    for (char c : s) out = out + ConcatHash(c);
    return out;
}

int main() {
    ConcatHash ab = hashOf("ab"), ra = hashOf("ra");
    ConcatHash word = hashOf("abracadabra");
    cout << "ab + ra == abra? " << (ab + ra == hashOf("abra") ? "sim" : "não") << '\n';
    cout << "ra + ab == abra? " << (ra + ab == hashOf("abra") ? "sim" : "não") << '\n';
    ConcatHash built = ab + ra + hashOf("cad") + ab + ra;
    cout << "montada em pedaços: " << (built == word ? "igual" : "diferente") << ", "
         << built.len << " letras\n";
}
