// SPDX-License-Identifier: MIT
int main() {
    auto print = [](const vector<long long>& v) {
        for (size_t i = 1; i < v.size(); i++) cout << v[i] << ' ';
        cout << '\n';
    };
    vector<long long> ones = {0, 1, 1, 1, 1, 1, 1};  // indices 1..6
    vector<long long> d = ones, m = ones;
    divisorSum(d);  // number of divisors
    print(d);
    multipleSum(m);  // number of multiples up to 6
    print(m);
    print(gcdConv(ones, ones));  // pairs with each gcd
    print(lcmConv(ones, ones));  // pairs with each lcm up to 6
}
