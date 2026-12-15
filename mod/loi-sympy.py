# Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
# Lõi mở rộng ISACAL 990VN PLUS: dịch cú pháp ISACAL sang SymPy, trả kết quả theo kiểu ISACAL.
# Chạy trong Pyodide (WebAssembly) trên trình duyệt, chỉ nạp khi người dùng bật "Lõi mở rộng".
# SymPy: giấy phép BSD-3-Clause. Pyodide: MPL-2.0.
from sympy import *
from sympy.parsing.sympy_parser import (parse_expr, standard_transformations,
    implicit_multiplication, convert_xor)
import re as _re

x, y, z, t, n, k, a, b, c, s, u, v, w = symbols('x y z t n k a b c s u v w')
_tdg = Symbol('t', positive=True)
_TR = standard_transformations + (implicit_multiplication, convert_xor)

def _bang(src):
    '''Đổi mỗi "A = B" trong một đối số thành "(A)-(B)" (phương trình đưa về dạng = 0).'''
    o = src
    while True:
        p = -1
        for j, ch in enumerate(o):
            if ch == '=' and (j == 0 or o[j-1] not in '<>!=') and (j + 1 >= len(o) or o[j+1] != '='):
                p = j
                break
        if p < 0:
            return o
        d = 0; i = p - 1
        while i >= 0:
            ch = o[i]
            if ch in ')]':
                d += 1
            elif ch in '([':
                if d == 0:
                    break
                d -= 1
            elif ch in ',;' and d == 0:
                break
            i -= 1
        d = 0; j = p + 1
        while j < len(o):
            ch = o[j]
            if ch in '([':
                d += 1
            elif ch in ')]':
                if d == 0:
                    break
                d -= 1
            elif ch in ',;' and d == 0:
                break
            j += 1
        o = o[:i+1] + '(' + o[i+1:p] + ')-(' + o[p+1:j] + ')' + o[j:]

def _bien(f):
    fs = sorted(getattr(f, 'free_symbols', set()), key=str)
    if x in fs or not fs:
        return x
    return fs[0]

def _bpt(e):
    return e.lhs - e.rhs if isinstance(e, Equality) else e

def _tp(f, lo, hi, var=None):
    return integrate(f, (var or _bien(f), lo, hi))

def _integrate(f, var=None, lo=None, hi=None):
    var = var or _bien(f)
    return integrate(f, (var, lo, hi)) if lo is not None else integrate(f, var)

# log theo quy ước ISACAL và Casio (báo cáo kiểm thử 15/12/2026): log(x) cơ số 10, log(a, b) cơ số a của b; SymPy hiểu log là ln
def _log10(*q):
    return log(q[1], q[0]) if len(q) == 2 else log(q[0], 10)

_THO = [None]  # phương trình đọc không rút gọn (x/x = 1 giữ mẫu x), để lấy miền xác định

def _solve(e, *vs):
    if isinstance(e, (list, tuple)):
        return solve(list(e), *vs, dict=True)
    # đồng nhất thức: SymPy solve(0, x) trả [] nên trước đây báo nhầm "Vô nghiệm" (sin²x + cos²x = 1)
    try:
        if simplify(_bpt(e)) == 0:
            # 15/12/2026: trừ các điểm ngoài miền xác định (x/x = 1 đúng với x ≠ 0)
            th = None
            if _THO[0]:
                try:
                    th = parse_expr(_THO[0], local_dict=dict(NS), transformations=_TR, evaluate=False)
                except Exception:
                    th = None
            if th is not None:
                var = vs[0] if vs else _bien(th)
                try:
                    bo = set()  # các điểm làm mẫu bằng 0 (lũy thừa số mũ âm trong bản chưa rút gọn)
                    for q in preorder_traversal(th):
                        if isinstance(q, Pow) and q.exp.is_number and q.exp.is_negative and q.base.has(var):
                            for z in solveset(q.base, var, S.Reals):
                                bo.add(z)
                    if bo:
                        return f'{var} ∈ ℝ \\ {{' + ', '.join(str(q) for q in sorted(bo, key=lambda q: float(q))) + f'}} (đồng nhất thức; ĐK mẫu khác 0)'
                except Exception:
                    pass
            return 'Mọi số thực (đồng nhất thức)'
    except Exception:
        pass
    var = vs[0] if vs else _bien(_bpt(e))
    return solve(e, var, dict=False)

def _hept(*eqs):
    if len(eqs) == 1 and isinstance(eqs[0], (list, tuple)):
        eqs = tuple(eqs[0])
    return solve(list(eqs), dict=True)

def _limit(f, var=None, pt=0, dir='+-'):
    return limit(f, var or _bien(f), pt, dir)

def _sum(f, var, lo, hi):
    return summation(f, (var, lo, hi))

def _taylor(f, var=None, m=5, at=0):
    var = var or _bien(f)
    p = series(f, var, at, int(m) + 1, dir='+').removeO()
    # 15/12/2026: |x| tại 0 khai triển phải ra x, trái ra −x: không có khai triển Taylor hai phía
    if f.has(Abs, sign, floor, ceiling, Heaviside, Piecewise):
        q = series(f, var, at, int(m) + 1, dir='-').removeO()
        if simplify(p - q) != 0:
            raise ValueError(f'Không có khai triển Taylor bậc {int(m)} tại {var} = {at}: khai triển bên phải ({p}) khác bên trái ({q}), hàm không khả vi đủ cấp tại đây.')
    return p

def _N(e, d=15):
    return N(e, int(d))

NS = {
    'x': x, 'y': y, 'z': z, 't': t, 'n': n, 'k': k, 'a': a, 'b': b, 'c': c, 's': s, 'u': u, 'v': v, 'w': w,
    'e': E, 'i': I, 'pi': pi, 'oo': oo, 'inf': oo, 'ln': log, 'log': _log10, 'abs': Abs, 'cbrt': cbrt,
    'nthroot': lambda q, m: root(q, m), 'tp': _tp, 'integrate': _integrate, 'solve': _solve, 'hept': _hept,
    'limit': _limit, 'sum': _sum, 'taylor': _taylor, 'N': _N, 'nCr': binomial, 'nPr': lambda q, r: ff(q, r),
    'matrix': lambda *r: Matrix(r), 'det': lambda m: m.det(), 'inv': lambda m: m.inv(),
    'eig': lambda m: m.eigenvals(multiple=True), 'partfrac': lambda f, var=None: apart(f, var or _bien(f)),
    'ptnt': factorint, 'nt': isprime, 'ucln': lambda *q: gcd(list(q)), 'bcnn': lambda *q: lcm(list(q)),
    'phi': totient, 'souoc': divisor_count, 'tonguoc': lambda q: divisor_sigma(q, 1),
    # 15/12/2026: nhận cả cú pháp 3 tham số laplace(f, t, s), ilaplace(F, s, t)
    'laplace': lambda f, var=t, out=s: laplace_transform(f, var, out, noconds=True),
    'ilaplace': lambda F, var=s, out=t: inverse_laplace_transform(F, var, _tdg).subs(_tdg, out),
    'dirac': DiracDelta, 'heaviside': Heaviside, 'zeta': zeta, 'gamma': gamma, 'erf': erf,
    'asin': asin, 'acos': acos, 'atan': atan, 'sinh': sinh, 'cosh': cosh, 'tanh': tanh,
    'simplify': simplify, 'expand': expand, 'factor': factor, 'diff': diff, 'sqrt': sqrt,
}

def _xau(r):
    if isinstance(r, str):
        return r
    if isinstance(r, dict):
        return ', '.join(f'{_xau(p)} = {_xau(q)}' for p, q in r.items())
    if isinstance(r, (list, tuple)):
        if not r:
            return 'Vô nghiệm'
        return '; '.join(_xau(q) for q in r)
    if r is True or r is False:
        return 'Đúng' if r else 'Sai'
    o = sstr(r)
    o = o.replace('**', '^').replace('log(', 'ln(').replace('exp(', 'e^(')
    o = _re.sub(r'\bI\b', 'i', o)
    o = _re.sub(r'\bE\b', 'e', o)
    o = _re.sub(r'\bzoo\b', '∞̃', o)
    o = _re.sub(r'\boo\b', '∞', o)
    o = _re.sub(r'\bpi\b', 'π', o)
    return o

def _tex(r):
    try:
        if isinstance(r, (dict, list, tuple)) or r is True or r is False:
            return None
        return latex(r, ln_notation=True, imaginary_unit='i')
    except Exception:
        return None

def _thapphan(r, so=30):
    try:
        if isinstance(r, (list, tuple)):
            return '; '.join(_thapphan(q, so) for q in r)
        if isinstance(r, dict):
            return ', '.join(f'{_xau(p)} = {_thapphan(q, so)}' for p, q in r.items())
        if getattr(r, 'free_symbols', None):
            return None
        return _xau(N(r, so))
    except Exception:
        return None

def _cham_phay(src):
    '''15/12/2026: ISACAL ngăn đối số bằng ; (hept(x+y=3; x-y=1)); SymPy cần dấu phẩy. Đổi ; thành , (ISACAL không dùng ; vào việc khác).'''
    return src.replace(';', ',')

def tinh(src, dec=False):
    s0 = src.strip()
    m = _re.match(r'^sympy\(([\s\S]*)\)$', s0)
    if m:
        s0 = m.group(1)
    ptnt = _re.match(r'^ptnt\(', s0)
    s1 = _bang(_cham_phay(s0))
    _THO[0] = None
    if s1 != s0:
        if _re.match(r'^\(', s1):
            _THO[0] = s1
        else:
            ms = _re.match(r'^solve\(([\s\S]*)\)$', s1)
            if ms:
                d = 0
                for j, ch in enumerate(ms.group(1)):
                    if ch in '([':
                        d += 1
                    elif ch in ')]':
                        d -= 1
                    elif ch == ',' and d == 0:
                        _THO[0] = ms.group(1)[:j]
                        break
                else:
                    _THO[0] = ms.group(1)
    e = parse_expr(s1, local_dict=dict(NS), transformations=_TR, evaluate=True)
    if s1 != s0 and _re.match(r'^\(', s1):
        e = _solve(e)
    if ptnt and isinstance(e, dict):
        return {'s': ' · '.join(f'{p}^{q}' if q > 1 else f'{p}' for p, q in sorted(e.items())), 'tex': None, 'chua': False}
    chua = isinstance(e, Basic) and e.has(Integral, Limit, Sum)
    out = {'s': _xau(e), 'tex': _tex(e), 'chua': bool(chua)}
    if dec:
        d = _thapphan(e)
        if d:
            out['d'] = d
    return out
