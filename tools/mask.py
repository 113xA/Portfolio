"""The user's DJ mask (mask_v2_prod.stl, OpenSCAD) as a small file for the page: welded, smooth where the angle is small, in the axes of the device."""
import gzip, re, struct, sys
import numpy as np
src, out = sys.argv[1], sys.argv[2]
v = np.array([l.split()[1:4] for l in open(src) if l.lstrip().startswith('vertex')], float)
key = np.round(v, 3); pts, idx = np.unique(key, axis=0, return_inverse=True); tri = idx.reshape(-1, 3)
tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
a, b, c = pts[tri[:, 0]], pts[tri[:, 1]], pts[tri[:, 2]]; n = np.cross(b - a, c - a); area = np.linalg.norm(n, axis=1); ok = area > 1e-6; tri, n, area = tri[ok], n[ok], area[ok]; fn = n / area[:, None]
at = [[] for _ in pts]
for t, f in enumerate(tri):
    for k in f: at[k].append(t)
cos = np.cos(np.radians(32)); made, P, N, I = {}, [], [], []
for t, f in enumerate(tri):
    for k in f:
        near = [u for u in at[k] if fn[u] @ fn[t] > cos]; m = (fn[near] * area[near][:, None]).sum(0); m /= np.linalg.norm(m); q = (k, *np.round(m * 60).astype(int))
        if q not in made: made[q] = len(P); P.append(pts[k]); N.append(m)
        I.append(made[q])
P, N = np.array(P), np.array(N); P -= (P.min(0) + P.max(0)) / 2; s = 1 / 109.4; turn = lambda m: np.stack([m[:, 1], -m[:, 0], m[:, 2]], 1); P, N = turn(P) * s, turn(N); size = abs(P).max()
assert len(P) < 65536, len(P)
raw = struct.pack('<IIf', len(P), len(I) // 3, size) + np.round(P / size * 32767).astype('<i2').tobytes() + np.hstack([np.round(N * 127), np.zeros((len(N), 1))]).astype('i1').tobytes() + np.array(I, '<u2').tobytes()
data = gzip.compress(raw, 9); open(out, 'wb').write(data); print(len(P), 'points', len(I) // 3, 'triangles', len(raw), 'bytes', len(data), 'packed', P.min(0).round(2), P.max(0).round(2))
