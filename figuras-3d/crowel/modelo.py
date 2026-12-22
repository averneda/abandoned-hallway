import sys, numpy as np, trimesh
from shapely.geometry import Polygon, Point, box, MultiPoint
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
    m = trimesh.creation.extrude_polygon(poly, grosor); m.apply_transform(rot(np.pi/2, [1,0,0])); m.apply_transform(M); add(color, m); return m
def estrella5(cx, cy, cz, r, angulo, color):
    pts = []
    for i in range(10):
        ang = i * np.pi / 5 - np.pi / 2
        rr = r if i % 2 == 0 else r * 0.4
        pts.append((rr * np.cos(ang), rr * np.sin(ang)))
    poly = Polygon(pts)
    m = trimesh.creation.extrude_polygon(poly, 0.15)
    m.apply_transform(rot(np.pi/2, [0, 1, 0]))
    m.apply_transform(rot(angulo, [0, 0, 1]))
    m.apply_translation([cx, cy, cz]); add(color, m); return m

BASE = 3.0
base = trimesh.creation.cylinder(radius=1, height=BASE, sections=128)
base.apply_scale([32, 32, 1]); base.apply_translation([0, 0, BASE/2]); add('negro', base)

# ---------- Crowel: el cuervo misterioso con vestido largo ----------
# El vestido morado del juego se hace en gris (no hay morado en la impresora)
# De frente, misterioso, con una cinta en la mano derecha

z0 = BASE  # el suelo

# --- Las patitas de pájaro que asoman por debajo del vestido ---
for sx in (-1, 1):
    fx = sx * 5
    cilindro([fx, 0, z0], [fx, 0, z0 + 5], 1.2, 'gris')  # la pata
    for d in (-2.2, 0, 2.2):  # los tres deditos
        esfera([fx + d, -1.8, z0 + 0.8], 1.0, 'negro')

# --- El vestido largo (forma de campana, roto por abajo) ---
# Construir como un cono truncado con forma irregular abajo
vest_bajo = z0 + 3        # donde empieza (cubre las patas)
vest_alto = z0 + 48       # donde acaba (los hombros)
vest_ancho_bajo = 18       # radio abajo
vest_ancho_alto = 8        # radio arriba (hombros)

# El vestido según el dibujo de Elora:
# línea dorada arriba, línea dorada abajo, estrellas fuera de las líneas, medio liso
bandas = [
    (0.00, 0.15, 'gris'),    # abajo: zona de estrellas
    (0.15, 0.17, 'blanco'),  # línea dorada de abajo
    (0.17, 0.85, 'gris'),    # medio: morado liso (sin nada)
    (0.85, 0.87, 'blanco'),  # línea dorada de arriba
    (0.87, 1.00, 'gris'),    # arriba: zona de estrellas
]
for f_start, f_end, color in bandas:
    n_rings = max(1, int((f_end - f_start) * 20))
    for k in range(n_rings):
        f = f_start + (k + 0.5) / n_rings * (f_end - f_start)
        z = vest_bajo + f * (vest_alto - vest_bajo)
        r = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
        h = (vest_alto - vest_bajo) * (f_end - f_start) / n_rings + 0.3
        ring = trimesh.creation.cylinder(radius=r, height=h, sections=48)
        ring.apply_scale([1, 0.6, 1])
        ring.apply_translation([0, 0, z])
        add(color, ring)

# Las 2 líneas doradas como bolitas visibles
for tira_f in [0.15, 0.85]:
    z_t = vest_bajo + tira_f * (vest_alto - vest_bajo)
    r_t = vest_ancho_bajo + tira_f * (vest_ancho_alto - vest_ancho_bajo)
    n_bolas = int(r_t * 3)
    for i in range(n_bolas):
        th = i * 2 * np.pi / n_bolas
        x = r_t * np.cos(th)
        y = r_t * 0.6 * np.sin(th)
        esfera([x, y, z_t], 0.8, 'blanco')

# Estrellas de 5 puntas planas sobre el vestido, arriba y abajo de las líneas
np.random.seed(42)
# Estrellas de abajo (entre 0.02 y 0.13)
for _ in range(10):
    f = np.random.uniform(0.02, 0.13)
    z = vest_bajo + f * (vest_alto - vest_bajo)
    r_aqui = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
    th = np.random.uniform(0, 2 * np.pi)
    x = (r_aqui - 0.3) * np.cos(th)
    y = (r_aqui - 0.3) * 0.6 * np.sin(th)
    estrella5(x, y, z, 2.5, th, 'blanco')
# Estrellas de arriba (entre 0.89 y 0.97)
for _ in range(10):
    f = np.random.uniform(0.89, 0.97)
    z = vest_bajo + f * (vest_alto - vest_bajo)
    r_aqui = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
    th = np.random.uniform(0, 2 * np.pi)
    x = (r_aqui - 0.3) * np.cos(th)
    y = (r_aqui - 0.3) * 0.6 * np.sin(th)
    estrella5(x, y, z, 2.5, th, 'blanco')

# --- La capucha caída detrás de la cabeza ---
capucha_z = vest_alto + 2
capucha = trimesh.creation.icosphere(subdivisions=3, radius=12)
capucha.apply_scale([1, 0.5, 0.4])
capucha.apply_translation([0, 0, capucha_z])
add('gris', capucha)
# Borde dorado de la capucha
for i in range(32):
    th = i * 2 * np.pi / 32
    if np.sin(th) > -0.3:  # solo la parte visible
        x = 12 * np.cos(th)
        y = 6 * np.sin(th)
        esfera([x, y, capucha_z - 3.5], 0.6, 'blanco')

# --- Las alas-mano hacia delante, sujetando papeles (como en el dibujo de Elora) ---
manga_z = vest_alto - 4
for sx in (-1, 1):
    manga_x = sx * (vest_ancho_alto + 2)
    punta_x = sx * 5
    punta_y = -vest_ancho_alto - 12
    cilindro([manga_x, 0, manga_z], [punta_x, punta_y, manga_z - 6], 3.5, 'gris')
    for k in range(3):
        dx = sx * 1.5
        dz = -2 + k * 2.2
        esfera([punta_x + dx, punta_y - 1, manga_z - 6 + dz], 1.4, 'negro')

# Papeles entre las dos manos (delante del cuerpo)
for i in range(3):
    papel = trimesh.creation.box([10, 0.3, 8])
    papel.apply_translation([0, -vest_ancho_alto - 13, manga_z - 6 + i * 0.4])
    add('blanco', papel)

# --- La cabeza negra ---
cabeza_z = vest_alto + 10
cabeza_r = 10
esfera([0, 0, cabeza_z], cabeza_r, 'negro')

# Brillo en la cabeza (como en el juego, reflejos de pluma)
esfera([-4, -5, cabeza_z - 2], 3.5, 'gris', esc=(1, 0.5, 0.6))

# --- Las plumitas de punta arriba (la cresta) ---
plumas = [(-2.5, 0, cabeza_z + 8.5), (0.5, 0, cabeza_z + 12), (3, 0, cabeza_z + 9)]
for px, py, pz in plumas:
    # Cada pluma es un cono fino
    cono = trimesh.creation.cone(radius=1.8, height=6)
    cono.apply_translation([px, py, pz])
    add('negro', cono)

# --- Los ojos (los dos medio cerrados, mirando abajo hacia los papeles) ---
yF = -cabeza_r + 1.5  # la cara delante
ojo_z = cabeza_z + 1.5

# Ojo izquierdo: medio cerrado, pupila mirando abajo
esfera([-4, yF, ojo_z], 2.5, 'blanco')
esfera([-4, yF - 0.5, ojo_z - 1.0], 1.4, 'negro')  # pupila abajo
parpado_izq = trimesh.creation.icosphere(subdivisions=3, radius=3.0)
parpado_izq.apply_scale([1, 0.6, 0.5])
parpado_izq.apply_translation([-4, yF - 0.5, ojo_z + 1.8])
add('negro', parpado_izq)

# Ojo derecho: medio cerrado, pupila mirando abajo
esfera([4, yF, ojo_z], 2.5, 'blanco')
esfera([4, yF - 0.5, ojo_z - 1.0], 1.4, 'negro')  # pupila abajo
parpado_der = trimesh.creation.icosphere(subdivisions=3, radius=3.0)
parpado_der.apply_scale([1, 0.6, 0.5])
parpado_der.apply_translation([4, yF - 0.5, ojo_z + 1.8])
add('negro', parpado_der)

# --- El pico (de frente, apunta hacia abajo) ---
pico_z = cabeza_z - 3.5
# El pico como un cono apuntando hacia abajo
pico = trimesh.creation.cone(radius=3, height=8)
pico.apply_transform(rot(np.pi, [1, 0, 0]))  # invertir para que apunte abajo
pico.apply_translation([0, yF - 1, pico_z])
add('gris', pico)

# --- El colgante de luna (blanco, ya que el dorado no se puede) ---
luna_z = vest_alto + 1
esfera([0, -8, luna_z], 1.8, 'blanco')           # la luna llena
esfera([0.8, -7.6, luna_z + 0.5], 1.4, 'negro')  # el mordisco que hace la media luna

# ---------- Exportar ----------
escena = trimesh.Scene()
for n, l in P.items():
    for mm in l:
        mm.visual.face_colors = COL[n]; escena.add_geometry(mm)
escena.export(OUT + '/crowel.glb')
b = escena.bounds; print('medidas (mm):', np.round(b[1] - b[0], 1))
