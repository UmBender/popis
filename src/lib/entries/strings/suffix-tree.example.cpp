// SPDX-License-Identifier: MIT
int main() {
    SuffixTree tree("banana");
    cout << "nós: " << tree.nodes.size() << '\n';
    for (int v : tree.nodes[0].children) {
        const auto &node = tree.nodes[v];
        cout << "aresta " << tree.s.substr(node.l, node.r - node.l)
             << ", sufixos abaixo: " << node.hi - node.lo << '\n';
    }
    cout << "contém nan: " << (tree.contains("nan") ? "sim" : "não") << '\n';
    cout << "ana começa em:";
    for (int i : tree.occurrences("ana")) cout << ' ' << i;
    cout << '\n';
}
