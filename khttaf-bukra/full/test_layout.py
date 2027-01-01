from layout import *
head_ = (800, 300, 1100, 600)
s = [([head_], {'a': (850, 350, 1050, 450), 'b': (100, 100, 300, 200)})] * 3
o = solve(s)
b = (100 + o['b'][0], 100 + o['b'][1], 300 + o['b'][0], 200 + o['b'][1])
m = (850 + o['a'][0], 350 + o['a'][1], 1050 + o['a'][0], 450 + o['a'][1])
assert not hit(m, head_) and not hit(b, head_) and not hit(m, b) and m[0] >= 8 and m[3] <= 1072, o
print('layout ok', o)
