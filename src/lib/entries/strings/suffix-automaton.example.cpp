// SPDX-License-Identifier: MIT
int main() {
    SuffixAutomaton a("abcbc");
    cout << "contém cbc: " << (a.contains("cbc") ? "sim" : "não") << '\n';
    cout << "contém ca: " << (a.contains("ca") ? "sim" : "não") << '\n';
    cout << "ocorrências de bc: " << a.occurrences("bc") << '\n';
    cout << "substrings distintas: " << a.distinctSubstrings() << '\n';
}
