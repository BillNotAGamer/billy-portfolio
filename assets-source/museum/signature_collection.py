"""BILLY - The Museum of Built Worlds. Phase 03: the Signature Collection.

Three static works for the Unified Grand Hall, authored as one family and built into the museum scene
by author_museum.py (which supplies the mesh accumulator, the materials and the light list):

  A  The Stratified Order    the stack    four interlocking beds, split stone to honed stone, one bronze
  B  The Art of Welcome      the fold     two stone leaves lined with bronze that open round a hollow
  C  The Passage of Clarity  the passage  three turning gates of stone and bronze, three planes of glass

One bright bronze line runs through all three: held in A's stepped seams, opened along B's rims, crossed
in C's thresholds. Each work is written in its own frame: u to the right, y up, w toward the visitor
(metres); `Frame` places it in the museum (Three axes, Y up). Nothing moves.
"""

import math
import bmesh
from mathutils import Vector, noise

BASE_TOP = 0.24


class Frame:
    """Local (u, y, w) to museum coordinates; yaw turns the front (+w) from +z toward +x, degrees."""

    def __init__(self, centre, yaw):
        self.c, a = centre, math.radians(yaw)
        self.cos, self.sin = math.cos(a), math.sin(a)

    def __call__(self, u, y, w):
        return (self.c[0] + u * self.cos + w * self.sin, y, self.c[1] - u * self.sin + w * self.cos)


def smooth(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def bump(t, at, left, right):
    """A soft hill: 1 at `at`, 0 at `at - left` and `at + right`."""
    return smooth(1 - (at - t) / left) if t < at else smooth(1 - (t - at) / right)


class Work:
    def __init__(self, api, frame):
        self.api, self.frame = api, frame

    def put(self, soup, verts, faces, mat, warp=None):
        out = []
        for u, y, w in verts:
            if warp:
                u, y, w = warp(u, y, w)
            out.append(self.api.P(self.frame(u, y, w)))
        soup.raw(out, faces, mat)

    def solid(self, soup, bottom, top, mat, chamfer=0.014, warp=None):
        """A convex or concave prism between two matching outlines, every edge chamfered."""
        bm = bmesh.new()
        n = len(bottom)
        lo = [bm.verts.new(p) for p in bottom]
        hi = [bm.verts.new(p) for p in top]
        bm.faces.new(list(reversed(lo)))
        bm.faces.new(hi)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        if chamfer:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=chamfer, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
        bm.verts.index_update()
        self.put(soup, [tuple(v.co) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], mat, warp)
        bm.free()

    def slab(self, soup, outline, w0, w1, mat, chamfer=0.014, warp=None):
        """An outline in elevation (u, y) given depth from w0 (back) to w1 (front)."""
        self.solid(soup, [(u, y, w0) for u, y in outline], [(u, y, w1) for u, y in outline], mat, chamfer, warp)

    def block(self, soup, u0, u1, y0, y1, w0, w1, mat, chamfer=0.012, warp=None):
        self.slab(soup, [(u0, y0), (u1, y0), (u1, y1), (u0, y1)], w0, w1, mat, chamfer, warp)


def box(u0, u1, y0, y1, d0, d1):
    v = [(u, y, d) for y in (y0, y1) for u, d in ((u0, d0), (u0, d1), (u1, d1), (u1, d0))]
    return v, [(0, 3, 2, 1), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]


def plinth(api, soup, centre, radius):
    """A thin dark stone disc floating over a shadow gap with a hidden line of light."""
    cx, cz = centre
    n = 96
    ring = [(radius - 0.2, 0.0), (radius - 0.2, 0.1), (radius, 0.1), (radius, BASE_TOP - 0.02), (radius - 0.02, BASE_TOP), (0.0, BASE_TOP)]
    verts, faces = [], []
    for k in range(n):
        a = math.tau * k / n
        for r, y in ring[:-1]:
            verts.append(api.P((cx + math.cos(a) * r, y, cz + math.sin(a) * r)))
    m = len(ring) - 1
    for k in range(n):
        j = (k + 1) % n
        for i in range(m - 1):
            faces.append((k * m + i, k * m + i + 1, j * m + i + 1, j * m + i))
    faces.append(tuple(k * m + m - 1 for k in reversed(range(n))))
    soup.raw(verts, faces, api.BASE)
    r = radius - 0.19
    api.LIGHT.loft(
        [[(cx + math.cos(math.tau * i / 96) * r, y, cz + math.sin(math.tau * i / 96) * r) for y in (0.025, 0.085)] for i in range(97)],
        api.GLOW,
        caps=False,
        closed=False,
    )


# ------------------------------------------------------------------ A: The Stratified Order
def stratified_order(api, soup, centre):
    """Four beds climb from split stone to honed stone, dipping and turning a little as they rise. Each
    hooks over the one below through a stepped joint that opens into a window, and one bright bronze line
    is held in every seam. The third bed is solid bronze: the key that locks the others."""
    w = Work(api, Frame(centre, 21.0))
    LEAN, BATTER, DIP = 0.125, 0.025, 0.085

    def bed(turn, taper=0.0, off=0.0):
        a = math.radians(turn)

        def warp(u, y, d):
            d = d * (1 - BATTER * y) * (1 - taper * max(0.0, y - 4.0)) + off
            v = y + DIP * u * smooth(y / 1.3)  # the bedding dips; the foot stands level
            u2, d2 = u * math.cos(a) + d * math.sin(a), d * math.cos(a) - u * math.sin(a)
            return (u2 - 0.5 + LEAN * v, v + BASE_TOP, d2)

        return warp

    gap = 0.06
    s1 = [(-1.5, 0), (1.5, 0), (1.5, 2.1), (0.74, 2.1), (0.74, 1.15), (-1.5, 1.15)]
    s2 = [(-1.64, 1.15 + gap), (0.14, 1.15 + gap), (0.14, 2.1 + gap), (1.36, 2.1 + gap), (1.36, 3.0), (-0.74, 3.0), (-0.74, 3.95), (-1.64, 3.95)]
    s3 = [(-0.14, 3.0 + gap), (1.66, 3.0 + gap), (1.66, 5.0), (0.8, 5.0), (0.8, 4.32), (-1.56, 4.32), (-1.56, 3.95 + gap), (-0.14, 3.95 + gap)]
    s4 = [(-1.46, 4.32 + gap), (0.2, 4.32 + gap), (0.2, 5.0 + gap), (1.46, 5.0 + gap), (1.46, 7.05), (-1.46, 5.72)]
    # Bed 1 is as quarried (the visitor's faces split, the rest sawn), bed 2 honed, bed 3 the bronze key,
    # bed 4 the finest stone.
    b1, b2, b3, b4 = bed(-5), bed(0), bed(5), bed(9, 0.05)
    split_block(w, api.OPEN, s1, (-0.92, 0.9), api.SPLIT, api.STONE, b1)
    w.slab(soup, s2, -0.74, 1.02, api.STONE, 0.016, b2)
    w.slab(soup, s3, -0.84, 0.86, api.BRONZE, 0.02, b3)
    w.slab(soup, s4, -0.7, 0.94, api.FINE, 0.016, b4)
    # The line, held: a bright plate in every seam, two fingers behind the face.
    for path, d, b in (
        ([(-1.5, 1.15), (0.14, 1.15), (0.14, 2.1), (1.36, 2.1)], (-0.68, 0.87), b1),
        ([(-0.74, 3.95), (-0.74, 3.0), (1.36, 3.0)], (-0.68, 0.84), b2),
        ([(-1.46, 4.32), (0.2, 4.32), (0.2, 5.0), (1.46, 5.0)], (-0.6, 0.84), b3),
    ):
        for (ua, ya), (ub, yb) in zip(path, path[1:]):
            if abs(ya - yb) < 1e-6:
                lo, hi = min(ua, ub), max(ua, ub)
                w.block(soup, lo + 0.03, hi - 0.03, ya - 0.004, ya + gap + 0.004, *d, api.BRIGHT, 0.0, b)
            else:
                lo, hi = min(ya, yb), max(ya, yb)
                w.block(soup, ua - 0.01, ua + 0.012, lo, hi + gap, *d, api.BRIGHT, 0.0, b)


def split_block(w, soup, outline, depth, rough, sawn, warp, cell=0.1):
    """A bed whose front and right-hand faces are split: grids displaced by a bedded cleft, dying at edges."""
    d0, d1 = depth
    us = sorted({u for u, _ in outline})
    ys = sorted({y for _, y in outline})

    def ticks(vals):
        out = [vals[0]]
        for a, b in zip(vals, vals[1:]):
            n = max(1, round((b - a) / cell))
            out += [a + (b - a) * (i + 1) / n for i in range(n)]
        return out

    def inside(u, y):
        hit = False
        for (u0, y0), (u1, y1) in zip(outline, outline[1:] + outline[:1]):
            if (y0 > y) != (y1 > y) and u < (u1 - u0) * (y - y0) / (y1 - y0) + u0:
                hit = not hit
        return hit

    def edge(u, y):
        best = 9.0
        for (u0, y0), (u1, y1) in zip(outline, outline[1:] + outline[:1]):
            L = (u1 - u0) ** 2 + (y1 - y0) ** 2
            t = min(1, max(0, ((u - u0) * (u1 - u0) + (y - y0) * (y1 - y0)) / L))
            best = min(best, math.hypot(u - u0 - t * (u1 - u0), y - y0 - t * (y1 - y0)))
        return best

    def cleft(a, b, seed):
        p = Vector((a * 1.1 + seed, b * 2.3, seed * 0.7))
        big = noise.noise(p) * 0.6 + abs(noise.noise(p * 2.3)) * 0.5
        step = math.floor((b + 0.25 * noise.noise(Vector((a * 1.6, b, seed)))) * 4.2) / 4.2
        ledge = noise.noise(Vector((a * 0.9 + step * 7.1, step * 3.3, seed))) * 0.5
        return big * 0.09 + ledge * 0.1 + noise.noise(p * 7.0) * 0.016

    U, Y = ticks(us), ticks(ys)
    verts, faces, index = [], [], {}

    def vert(i, j):
        if (i, j) not in index:
            u, y = U[i], Y[j]
            k = smooth(edge(u, y) / 0.16)
            index[(i, j)] = len(verts)
            verts.append((u, y, d1 + (cleft(u, y, 3.1) + 0.05) * k))
        return index[(i, j)]

    for i in range(len(U) - 1):
        for j in range(len(Y) - 1):
            if inside((U[i] + U[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2):
                faces.append((vert(i, j), vert(i + 1, j), vert(i + 1, j + 1), vert(i, j + 1)))
    w.put(soup, verts, faces, rough, warp)
    # Right-hand face.
    right = max(u for u, _ in outline)
    y_hi = max(y for u, y in outline if u == right)
    W, Y2 = ticks([d0, d1]), ticks([0.0, y_hi])
    verts, faces = [], []
    for j, y in enumerate(Y2):
        for i, d in enumerate(W):
            k = smooth(min(d - d0, d1 - d, y, y_hi - y) / 0.16)
            verts.append((right + (cleft(d, y, 8.4) + 0.05) * k, y, d))
    n = len(W)
    for j in range(len(Y2) - 1):
        for i in range(n - 1):
            a = j * n + i
            faces.append((a + 1, a, a + n, a + n + 1))
    w.put(soup, verts, faces, rough, warp)
    # The sawn faces: back and every edge of the outline except the right-hand one.
    m = len(outline)
    verts = [(u, y, d0) for u, y in outline] + [(u, y, d1) for u, y in outline]
    faces = [tuple(reversed(range(m)))]
    for i in range(m):
        j = (i + 1) % m
        if outline[i][0] == right and outline[j][0] == right:
            continue
        faces.append((i, j, m + j, m + i))
    w.put(soup, verts, faces, sawn, warp)


# ---------------------------------------------------------------------- B: The Art of Welcome
def leaf(w, api, plan, height, lean, thick, stations, nt, belly=0.0):
    """One stone leaf lined with bronze. plan(s) -> (u, w) of its foot, height(s), lean(s): how far the rim
    moves along the outward normal. The lining is inward."""
    eps, ns = 1e-3, len(stations) - 1
    rows_o, rows_i = [], []
    for s in stations:
        p0, p1 = Vector(plan(max(0, s - eps))), Vector(plan(min(1, s + eps)))
        t = (p1 - p0).normalized()
        n = Vector((-t.y, t.x))  # outward: the foot walks from the right, round the back, to the left
        c = Vector(plan(s))
        h, le = height(s), lean(s)
        ro, ri = [], []
        for b in range(nt + 1):
            v = b / nt
            off = le * v ** 1.7 + belly * math.sin(math.pi * v)
            th = thick * (1 - 0.72 * smooth(v)) * (0.5 + 0.5 * smooth(min(s, 1 - s) / 0.07))
            y = h * v
            o, i = c + n * (off + th / 2), c + n * (off - th / 2)
            ro.append((o.x, y, o.y))
            ri.append((i.x, y, i.y))
        rows_o.append(ro)
        rows_i.append(ri)

    def sheet(rows, mat, flip):
        verts = [p for r in rows for p in r]
        m = nt + 1
        faces = []
        for a in range(ns):
            for b in range(nt):
                f = (a * m + b, (a + 1) * m + b, (a + 1) * m + b + 1, a * m + b + 1)
                faces.append(tuple(reversed(f)) if flip else f)
        w.put(api.OPEN, verts, faces, mat, lambda u, y, d: (u, y + BASE_TOP - 0.07, d))

    sheet(rows_o, api.FINE, False)
    sheet(rows_i, api.LINING, True)
    # The line, opened: a rounded bright rim from foot to foot round the whole leaf.
    path = [(rows_o[0][b], rows_i[0][b]) for b in range(nt)]
    path += [(rows_o[a][nt], rows_i[a][nt]) for a in range(ns + 1)]
    path += [(rows_o[ns][b], rows_i[ns][b]) for b in reversed(range(nt))]
    prof = 5
    verts, faces = [], []
    for k, (o, i) in enumerate(path):
        o, i = Vector(o), Vector(i)
        a, b = path[max(0, k - 1)], path[min(len(path) - 1, k + 1)]
        along = ((Vector(b[0]) + Vector(b[1])) - (Vector(a[0]) + Vector(a[1]))).normalized()
        across = o - i
        out = along.cross(across).normalized()
        mid = (o + i) / 2
        ref = mid - Vector(((rows_o[ns // 2][0][0] + rows_i[ns // 2][0][0]) / 2, 0.3, (rows_o[ns // 2][0][2] + rows_i[ns // 2][0][2]) / 2))
        if k < nt or k > nt + ns:
            # End edges: outward along the leaf, away from its body.
            body = Vector(rows_o[min(ns, 4)][min(k, nt)] if k < nt else rows_o[ns - 4][max(0, len(path) - 1 - k)])
            if out.dot(o - body) < 0:
                out = -out
        elif out.y < 0:
            out = -out
        r = across.length / 2 + 0.004
        for q in range(prof + 1):
            ang = math.pi * q / prof
            p = mid + across.normalized() * (math.cos(ang) * r) + out * (math.sin(ang) * r)
            verts.append(tuple(p))
    m = prof + 1
    for k in range(len(path) - 1):
        o = (Vector(path[k][0]) + Vector(path[k][1]) + Vector(path[k + 1][0]) + Vector(path[k + 1][1])) / 4
        for q in range(prof):
            f = (k * m + q, k * m + q + 1, (k + 1) * m + q + 1, (k + 1) * m + q)
            a, b, c, d = (Vector(verts[i]) for i in f)
            faces.append(tuple(reversed(f)) if (c - a).cross(d - b).dot((a + b + c + d) / 4 - o) < 0 else f)
    w.put(api.OPEN, verts, faces, api.BRIGHT, lambda u, y, d: (u, y + BASE_TOP - 0.07, d))


def art_of_welcome(api, soup, centre):
    """Two spiral leaves that never touch, each low where the other is tall. The guest leaf begins at the
    visitor's feet and climbs round the left; the host rises from the floor behind it to the height of the
    hall's wall and leans over the lit hollow. The way in lies between them."""
    w = Work(api, Frame(centre, -33.0))

    def arc(a0, a1, r0, r1, cu=0.0, cw=0.0):
        def plan(s):
            a = math.radians(a0 + (a1 - a0) * s)
            r = r0 + (r1 - r0) * s
            return (cu + r * math.cos(a), cw - r * math.sin(a))

        return plan

    def sweep(*stops):  # height through (s, h) stops, one smooth rise and fall
        def h(s):
            for (s0, h0), (s1, h1) in zip(stops, stops[1:]):
                if s <= s1:
                    return h0 + (h1 - h0) * smooth((s - s0) / (s1 - s0))
            return stops[-1][1]

        return h

    # s runs from the visitor's right, round the back, to the left.
    host_lean = lambda s: 0.18 - 1.05 * bump(s, 0.42, 0.42, 0.6)
    top, at = 4.75, 0.38  # the near side is a quarter ellipse: it springs upright from the floor
    fall = sweep((at, top), (1, 0.3))
    host_h = lambda s: max(0.06, top * math.sqrt(max(0.0, 1 - ((at - s) / at) ** 2))) if s < at else fall(s)
    host_s = [at * (1 - math.cos(math.pi / 2 * k / 40)) for k in range(40)] + [at + (1 - at) * k / 54 for k in range(55)]
    leaf(w, api, arc(-30, 206, 2.3, 1.42, 0.0, -0.1), host_h, host_lean, 0.26, host_s, 24, belly=0.1)
    guest_lean = lambda s: -0.12 + 0.62 * bump(s, 0.2, 0.2, 0.75)
    leaf(w, api, arc(152, 296, 2.05, 1.72, -0.1, 0.0), sweep((0, 2.7), (0.2, 3.15), (1, 0.28)), guest_lean, 0.2, [k / 64 for k in range(65)], 16, belly=0.05)


# ---------------------------------------------------------------- C: The Passage of Clarity
GATES = [  # (u, w, yaw, width, height, stone on the left)
    (-0.1, 1.62, -7.0, 4.3, 6.1, True),
    (0.1, 0.12, 0.0, 3.4, 5.05, False),
    (0.22, -1.32, 8.0, 2.6, 4.05, True),
]


def passage_of_clarity(api, soup, centre):
    """Each gate is two angles that complete one opening: a stone one (jamb and threshold) and a bronze
    one (lintel and jamb), changing hands from gate to gate. Behind each stands one plane of glass, now on
    one hand, now on the other; they overlap from the side and leave the axis clear."""
    base = Frame(centre, 7.0)
    for u0, w0, yaw, W, H, left in GATES:
        a = math.radians(yaw)

        def warp(u, y, d, u0=u0, w0=w0, a=a):
            return (u0 + u * math.cos(a) + d * math.sin(a), y + BASE_TOP, w0 - u * math.sin(a) + d * math.cos(a))

        w = Work(api, base)
        s = -1 if left else 1
        hw = W / 2
        # Stone angle: an inclined jamb (wide foot) and a low threshold running to the other side.
        foot, head, lint, t = 0.2 * W, 0.1 * W, 0.055 * H, 0.16
        dep = 0.43
        j = [(s * hw, 0.0), (s * (hw - foot), 0.0), (s * (hw - head), H - lint - 0.035), (s * hw, H - lint - 0.035)]
        w.slab(soup, j if s < 0 else list(reversed(j)), -dep, dep, api.STONE, 0.014, warp)
        a0, a1 = sorted((s * (hw - foot) - s * 0.004, -s * (hw - 0.12)))
        w.block(soup, a0, a1, 0.0, t, -0.2, 0.26, api.STONE, 0.012, warp)
        # Bronze angle.
        w.block(soup, -hw - 0.06, hw + 0.06, H - lint, H, -0.24, 0.24, api.BRONZE, 0.012, warp)
        b0, b1 = sorted((-s * (hw - 0.11), -s * hw))
        w.block(soup, b0, b1, 0.0, H - lint, -0.24, 0.24, api.BRONZE, 0.012, warp)
        # The line, crossed: a bright arris round the front of every opening, over the threshold too.
        e, f0, f1 = 0.026, 0.222, 0.246
        in_s, in_b = s * (hw - foot), -s * (hw - 0.11)
        lo, hi = sorted((s * (hw - head), in_b))
        w.block(soup, lo, hi, H - lint - 0.004, H - lint + e, f0, f1, api.BRIGHT, 0.0, warp)
        q0, q1 = sorted((in_b + s * 0.004, in_b - s * e))
        w.block(soup, q0, q1, t, H - lint + e, f0, f1, api.BRIGHT, 0.0, warp)
        lo, hi = sorted((in_s, in_b))
        w.block(soup, lo, hi, t - 0.004, t + 0.006, -0.06, 0.06, api.BRIGHT, 0.0, warp)
        # A line of light at the foot of every threshold: the way through, seen from afar.
        w.put(api.LIGHT, *box(lo + 0.06, hi - 0.06, 0.035, 0.06, 0.258, 0.268), api.GLOW, warp)
    glass = api.GLASS_SOUP
    w = Work(api, base)

    def pane(a, b, y0, y1, mat):
        pts = [(a[0], y0, a[1]), (b[0], y0, b[1]), (b[0], y1, b[1]), (a[0], y1, a[1])]
        k = len(glass.v)
        glass.v.extend(api.P(base(u, y + BASE_TOP, d)) for u, y, d in pts)
        glass.f.append((k, k + 1, k + 2, k + 3))
        glass.mi.append(glass._m(mat))
        d = Vector((b[0] - a[0], b[1] - a[1])).normalized()
        n = Vector((-d.y, d.x)) * 0.012

        def rail(p, q, ya, yb, mat):
            quad = [(p[0] + n.x, p[1] + n.y), (q[0] + n.x, q[1] + n.y), (q[0] - n.x, q[1] - n.y), (p[0] - n.x, p[1] - n.y)]
            w.solid(soup, [(u, ya + BASE_TOP, v) for u, v in quad], [(u, yb + BASE_TOP, v) for u, v in quad], mat, 0.0)

        rail(a, b, y1 - 0.004, y1 + 0.018, api.BRIGHT)
        rail(a, b, 0.0, y0 + 0.04, api.BRONZE)
        for p, sgn in ((a, 1), (b, -1)):
            rail(p, (p[0] + sgn * d.x * 0.024, p[1] + sgn * d.y * 0.024), y0, y1, api.BRIGHT)

    for ua, ub, d, yaw, h, mat in (
        (0.46, 2.3, 0.9, -3.5, 4.5, api.GLASS_A),
        (-1.95, -0.3, -0.58, 4.0, 3.7, api.GLASS_B),
        (0.5, 1.5, -2.05, 10.0, 2.9, api.GLASS_A),
    ):
        a = math.radians(yaw)
        pane((ua * math.cos(a), d - ua * math.sin(a)), (ub * math.cos(a), d - ub * math.sin(a)), 0.03, h, mat)


def build(api):
    """Build the collection (api.SOUP: closed solids; api.OPEN: wound sheets) and return its light list."""
    ex = {e["id"]: e for e in api.CFG["plan"]["exhibits"]}
    for e in ex.values():
        plinth(api, api.OPEN, e["center"], e["radius"])
    stratified_order(api, api.SOUP, ex["a"]["center"])
    art_of_welcome(api, api.SOUP, ex["b"]["center"])
    passage_of_clarity(api, api.SOUP, ex["c"]["center"])
    return [(l["name"], tuple(l["pos"]), tuple(l["target"]), l["angle"], l["power"]) for e in ex.values() for l in e["lights"]]
