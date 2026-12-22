import sys, numpy as np, trimesh
from shapely.geometry import Polygon, Point, box
from trimesh.transformations import rotation_matrix as rot, translation_matrix as tr
OUT = sys.argv[1]
COL = {'gris': [176,175,181,255], 'negro': [36,34,38,255], 'blanco': [244,244,244,255], 'rojo': [212,42,54,255]}
P = {k: [] for k in COL}
def add(color, m): P[color].append(m)
def esfera(c, r, color, esc=(1,1,1)):
    m = trimesh.creation.icosphere(subdivisions=3, radius=r); m.apply_scale(esc); m.apply_translation(c); add(color, m); return m
def cilindro(a, b, r, color):
    m = trimesh.creation.cylinder(radius=r, segment=[a, b], sections=24); add(color, m); return m
def placa(poly, grosor, M, color):
    # una forma 2D (en mm) extruida y colocada con la matriz M (la cara de delante mira a -Y)
    m = trimesh.creation.extrude_polygon(poly, grosor); m.apply_transform(rot(np.pi/2, [1,0,0])); m.apply_transform(M); add(color, m); return m

BASE = 3.0
base = trimesh.creation.cylinder(radius=1, height=BASE, sections=128); base.apply_scale([56, 30, 1]); base.apply_translation([0, 4, BASE/2]); add('negro', base)
antes = {k: len(v) for k, v in P.items()}

# ---------- Tarda (la de la tienda, gris), en el centro, con los brazos estirados y una cinta en la mano
W, D, H = 18.0, 13.0, 30.0       # el cuerpo
z0 = BASE + 7.0                   # las piernas debajo
pts = []
r = 3.2
for sx in (-1, 1):
    for sy in (-1, 1):
        for sz in (0, 1):
            pts.append(trimesh.creation.icosphere(2, r).vertices + [sx*(W/2-r), sy*(D/2-r), z0 + r + sz*(H-2*r)])
cuerpo = trimesh.convex.convex_hull(np.vstack(pts)); add('gris', cuerpo)
# los anillos del cuerpo (relieve)
for k in range(4):
    zz = z0 + 6 + k * 5.2
    ring = trimesh.creation.cylinder(radius=1, height=1.1, sections=48); ring.apply_scale([W/2+0.5, D/2+0.5, 1]); ring.apply_translation([0, 0, zz]); add('negro', ring)
# las piernas y los pies con deditos
for sx in (-1, 1):
    cilindro([sx*4.5, 0, BASE + 1.5], [sx*4.5, 0, z0 + 2], 2.6, 'gris')
    for k in (-1, 0, 1): esfera([sx*4.5 + k*2.1, -2.2, BASE + 1.0], 1.2, 'negro')
# los brazos: 3 a cada lado, estirados (Elora); el de arriba a la derecha sujeta la cinta
for sx in (-1, 1):
    for k, (zz, sube) in enumerate([(z0 + 7, -6), (z0 + 15, 0), (z0 + 23, 6)]):   # en abanico, más separados (Elora)
        a = [sx * (W/2 - 1), 0, zz]
        b = [sx * (W/2 + 13), -1.5, zz + sube]
        cilindro(a, b, 2.1, 'gris')
        for j in (-1, 0, 1): esfera([b[0] + sx*1.8, b[1] - 1, b[2] + j*1.7], 1.1, 'negro')
# la cinta en la mano de arriba a la derecha
mano = np.array([W/2 + 13 + 3, -1.5, z0 + 23 + 6 + 5])
cinta = trimesh.creation.box([12, 3.4, 7.5]); cinta.apply_translation(mano); add('negro', cinta)
for dx in (-3, 3):
    ventana = trimesh.creation.box([3, 1, 2.6]); ventana.apply_translation(mano + [dx, -1.6, 0.6]); add('blanco', ventana)
# la cara, en la parte de delante (y = -D/2)
yF = -D/2 + 0.4
Mf = lambda x, z: tr([x, yF, z])
zc = z0 + H - 8
placa(Polygon([(-2.2, 0), (0, 1.1), (2.2, 0), (2.2, 0.9), (0.4, 1.8), (2.2, 2.7), (2.2, 3.6), (-2.2, 1.6)]).buffer(0), 1.0, Mf(-4, zc), 'negro')   # el ojo guiñado «>»
placa(Point(0, 0).buffer(2.3), 1.0, Mf(3.6, zc + 1.6), 'negro')                     # el ojo redondo
placa(box(-2.6, -0.5, 2.6, 0.5), 1.0, Mf(3.4, zc + 5.2) @ rot(-0.25, [0, 1, 0]), 'negro')   # la ceja
boca = Polygon([(-1.8, 0), (4.6, 1.2), (4.2, -3.4), (1.6, -5.6), (-1.6, -4.6)])
placa(boca, 1.0, Mf(1.6, zc - 3.2), 'negro')
for (x, z) in [(0.4, -3.7), (2.2, -3.4), (3.9, -3.1), (1.0, -7.3), (2.8, -7.1)]:
    placa(box(-0.75, -0.75, 0.75, 0.75), 1.3, Mf(1.6 + x * 0.8, zc + z * 0.55 + 0.4), 'blanco')


# Tarda, un poco a la derecha y delante
TX, TY = 8.0, -10.0
for k, l in P.items():
    for mm in l[antes[k]:]: mm.apply_translation([TX, TY, 0])

# ---------- la Bloody Tarda en infinito (Elora): de pie detrás de Tarda, inclinado (el hueco de la derecha más abajo,
# a la altura de la cabeza de Tarda), y la cola baja por la izquierda hasta el suelo, donde está la cara mirando a Tarda
rs = 6.2
C = np.array([0.0, 16.0, 60.0]); a = 40.0; incl = np.radians(-22)
def lem(t):
    d = 1 + np.sin(t) ** 2
    x, z = a * np.cos(t) / d, a * np.sin(t) * np.cos(t) / d
    x, z = x * np.cos(incl) - z * np.sin(incl), x * np.sin(incl) + z * np.cos(incl)
    return np.array([C[0] + x, C[1] + 4.5 * np.sin(t), C[2] + z])
# el infinito se abre por el cruce del medio y desde ahí el cuerpo baja por detrás de Tarda hasta el suelo. En el
# suelo, la cola se va a la derecha (Elora: la línea azul) con la punta enroscada hacia arriba, y la cabeza se va a la
# izquierda y sube como un gancho, mirando a Tarda
def bez(p0, p1, p2, p3, n=40):
    return [(1-u)**3*p0 + 3*(1-u)**2*u*p1 + 3*(1-u)*u**2*p2 + u**3*p3 for u in np.linspace(0, 1, n)]
V = lambda *x: np.array(x, dtype=float)
inf = [lem(3 * np.pi / 2 + 0.22 + i * (2 * np.pi - 0.44) / 199) for i in range(200)]
zs = BASE + rs
# cola: la punta enroscada a la derecha, por el suelo hacia el medio de detrás, y sube al infinito
cola = bez(V(46, -6, BASE + 10), V(54, 0, BASE + 3), V(46, 10, zs), V(34, 12, zs))
cola += bez(V(34, 12, zs), V(20, 14, zs), V(8, 22, zs), V(6, 24, zs + 10))
cola += bez(V(6, 24, zs + 10), V(4, 25, zs + 26), inf[0] + V(4, 6, -12), inf[0])
# cabeza: baja del infinito por detrás, por el suelo hacia la izquierda y sube como un gancho
cab = bez(inf[-1], inf[-1] + V(-4, 6, -12), V(-4, 25, zs + 26), V(-6, 24, zs + 10))
cab += bez(V(-6, 24, zs + 10), V(-8, 22, zs), V(-34, 16, zs), V(-42, 2, zs))
cabeza = V(-27, -18, BASE + 33)   # un poco hacia delante, para que no la tape el brazo de Tarda
cab += bez(V(-42, 2, zs), V(-46, -14, zs), V(-30, -18, BASE + 8), cabeza)
linea = np.array(cola + inf + cab)
# repartir las bolitas del cuerpo a la misma distancia
d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(linea, axis=0), axis=1))]
paso = rs * 0.72
pts = [linea[np.searchsorted(d, x).clip(0, len(linea) - 1)] for x in np.arange(0, d[-1], paso)] + [cabeza]
for i, p in enumerate(pts[:-1]):
    f = 0.5 + 0.5 * min(1, i / 7)     # la punta de la cola, más fina
    esfera(p, rs * f, 'gris', esc=(1, 1, 1))
    if i % 4 == 2 and i > 4:
        q = pts[i + 1] - pts[i - 1]; q = q / np.linalg.norm(q)
        nrm = np.cross(q, [0, 1, 0]); nrm = nrm / (np.linalg.norm(nrm) or 1)
        esfera(p + nrm * rs * 0.95, 1.8, 'negro'); esfera(p - nrm * rs * 0.95, 1.8, 'negro')
# la cabeza en el suelo, mirando a Tarda
mira = np.array([TX, TY - 26, BASE + 30]) - cabeza; mira /= np.linalg.norm(mira)   # a Tarda, y un poco hacia quien la mira
esfera(cabeza, 8.4, 'gris')
zz = np.array([0, 0, 1.0]); eje = np.cross(zz, mira); Rm = rot(np.arccos(np.dot(zz, mira)), eje)
# los dos ojos negros con su espiral (Elora: en el juego se ve de lado, pero tiene dos)
u = np.cross(mira, [0, 0, 1.0]); u /= np.linalg.norm(u); v = np.cross(u, mira)
for lado in (-1, 1):
    cen = cabeza + mira * 7.3 + u * lado * 3.4 + v * 1.8
    ojo = trimesh.creation.cylinder(radius=2.7, height=1.6, sections=32); ojo.apply_transform(Rm); ojo.apply_translation(cen); add('negro', ojo)
    # como un agujero negro del espacio (Elora): un aro claro alrededor y tres brazos de remolino que se meten
    # hacia el centro negro, cada vez más finos
    for th in np.linspace(0, 2 * np.pi, 30, endpoint=False):
        esfera(cen + mira * 0.8 + u * 2.35 * np.cos(th) + v * 2.35 * np.sin(th), 0.38, 'gris')
    for brazo in range(3):
        for k in range(12):
            f = k / 11
            th = brazo * 2 * np.pi / 3 + f * 2.6 * lado
            rr = 2.1 - f * 1.6
            esfera(cen + mira * 0.85 + u * rr * np.cos(th) + v * rr * np.sin(th), 0.34 - f * 0.18, 'gris')
# la boca roja (cuadrada, como en el juego) debajo del ojo, con los dos dientes blancos de arriba
bc = cabeza + mira * 7.0 - v * 4.6
boc = trimesh.creation.box([5.6, 2.6, 3.4]); Mb = np.eye(4); Mb[:3, 0] = u; Mb[:3, 1] = mira; Mb[:3, 2] = v; Mb[:3, 3] = bc
boc.apply_transform(Mb); add('rojo', boc)
for k in (-1, 1):
    dd = trimesh.creation.box([1.2, 1.0, 1.2]); Md = Mb.copy(); Md[:3, 3] = bc + u * k * 1.4 + mira * 1.4 + v * 0.9
    dd.apply_transform(Md); add('blanco', dd)

escena = trimesh.Scene()
for n, l in P.items():
    for mm in l:
        mm.visual.face_colors = COL[n]; escena.add_geometry(mm)
escena.export(OUT + '/infinito.glb')
b = escena.bounds; print('medidas (mm):', np.round(b[1] - b[0], 1))
