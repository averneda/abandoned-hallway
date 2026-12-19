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

# El vestido: bandas de morado claro (gris) y morado oscuro (rojo) alternando,
# con tiras doradas (blanco) entre las bandas (como el dibujo de Elora)
# Secciones del vestido: 4 bandas con tiras doradas entre ellas
bandas = [
    (0.00, 0.20, 'gris'),    # banda 1: morado claro
    (0.20, 0.22, 'blanco'),  # tira dorada
    (0.22, 0.42, 'rojo'),    # banda 2: morado oscuro
    (0.42, 0.44, 'blanco'),  # tira dorada
    (0.44, 0.64, 'gris'),    # banda 3: morado claro
    (0.64, 0.66, 'blanco'),  # tira dorada
    (0.66, 0.86, 'rojo'),    # banda 4: morado oscuro
    (0.86, 0.88, 'blanco'),  # tira dorada
    (0.88, 1.00, 'gris'),    # arriba: morado claro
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

# Las tiras doradas como bolitas más visibles (bordes de las bandas)
z_tira = vest_bajo + (vest_alto - vest_bajo) * 0.45
for tira_f in [0.20, 0.42, 0.64, 0.86]:
    z_t = vest_bajo + tira_f * (vest_alto - vest_bajo)
    r_t = vest_ancho_bajo + tira_f * (vest_ancho_alto - vest_ancho_bajo)
    n_bolas = int(r_t * 3)
    for i in range(n_bolas):
        th = i * 2 * np.pi / n_bolas
        x = r_t * np.cos(th)
        y = r_t * 0.6 * np.sin(th)
        esfera([x, y, z_t], 0.8, 'blanco')

# Borde dorado de abajo del vestido
for i in range(48):
    th = i * 2 * np.pi / 48
    x = vest_ancho_bajo * np.cos(th)
    y = vest_ancho_bajo * 0.6 * np.sin(th)
    esfera([x, y, vest_bajo + 1.5], 1.0, 'blanco')

# Estrellitas por TODO el vestido (como en el dibujo de Elora: muchas, repartidas)
np.random.seed(42)
n_estrellas = 28
for _ in range(n_estrellas):
    f = np.random.uniform(0.15, 0.85)
    z = vest_bajo + f * (vest_alto - vest_bajo)
    r_aqui = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
    th = np.random.uniform(0, 2 * np.pi)
    x = (r_aqui - 1.5) * np.cos(th)
    y = (r_aqui - 1.5) * 0.6 * np.sin(th)
    esfera([x, y, z], 1.3, 'blanco')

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

# --- Las alas-mano (mangas del vestido con plumas como deditos) ---
manga_z = vest_alto - 4
for sx in (-1, 1):
    # La manga ancha
    manga_x = sx * (vest_ancho_alto + 2)
    punta_x = sx * (vest_ancho_alto + 18)
    cilindro([manga_x, 0, manga_z], [punta_x, -2, manga_z - 3], 3.5, 'gris')
    # Las plumas-deditos (3 por mano)
    for k in range(3):
        dx = sx * 2
        dz = -2 + k * 2.2
        esfera([punta_x + dx, -2.5, manga_z - 3 + dz], 1.4, 'negro')

# La cinta en la mano derecha (como en el juego, sujeta una cinta)
mano_x = vest_ancho_alto + 20
cinta = trimesh.creation.box([10, 3, 6])
cinta.apply_translation([mano_x, -2, manga_z - 2])
add('negro', cinta)
# Las ventanitas de la cinta
for dx in (-2.5, 2.5):
    ventana = trimesh.creation.box([2.5, 1, 2])
    ventana.apply_translation([mano_x + dx, -3.2, manga_z - 1.5])
    add('blanco', ventana)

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

# --- Los ojos (de frente: uno brillante, otro medio cerrado) ---
yF = -cabeza_r + 1.5  # la cara delante
ojo_z = cabeza_z + 1.5

# Ojo izquierdo: brillante y listo (abierto)
esfera([-4, yF, ojo_z], 2.5, 'blanco')       # el blanco del ojo
esfera([-3.6, yF - 0.5, ojo_z - 0.2], 1.4, 'negro')  # la pupila
esfera([-4.2, yF - 0.3, ojo_z + 0.6], 0.5, 'blanco')  # el brillito

# Ojo derecho: medio cerrado (misterioso), con párpado
esfera([4, yF, ojo_z], 2.5, 'blanco')        # el blanco del ojo
esfera([4.4, yF - 0.5, ojo_z - 0.2], 1.4, 'negro')   # la pupila
# El párpado que tapa la mitad de arriba
parpado = trimesh.creation.icosphere(subdivisions=3, radius=3.0)
parpado.apply_scale([1, 0.6, 0.5])
parpado.apply_translation([4, yF - 0.5, ojo_z + 1.8])
add('negro', parpado)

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
