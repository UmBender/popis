// SPDX-License-Identifier: MIT
int main() {
    AhoCorasick ac;
    vector<string> patterns = {"he", "she", "hers", "his"};
    for (const auto &p : patterns) ac.add(p);
    ac.build();
    string text = "ushershe";
    vector<long long> hits = ac.count(text);
    for (int i = 0; i < (int)patterns.size(); i++) cout << patterns[i] << ": " << hits[i] << '\n';
    int v = 0;
    for (int i = 0; i < (int)text.size(); i++) {
        v = ac.next(v, text[i]);
        if (ac.t[v].out > 0) cout << "terminam em " << i << ": " << ac.t[v].out << '\n';
    }
}
