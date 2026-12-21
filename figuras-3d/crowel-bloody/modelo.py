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
base_z = -15
base = trimesh.creation.cylinder(radius=1, height=BASE, sections=128)
base.apply_scale([32, 32, 1]); base.apply_translation([0, 0, base_z + BASE/2]); add('negro', base)

# ---------- CROWEL BLOODY: versión terrorífica ----------
# 4 ojos, 4 manos, alas enormes estiradas, capa volando, manchas rojas

z0 = BASE
vest_bajo = z0 + 3
vest_alto = z0 + 48

# --- Las garras de pájaro COLGANDO (está volando!) ---
pies_z = z0 - 2
for sx in (-1, 1):
    fx = sx * 6
    # Pierna colgando por debajo del vestido
    cilindro([fx, -3, vest_bajo], [fx, -3, pies_z], 1.5, 'rojo')
    # Pie colgando hacia abajo y un poco hacia atrás
    cilindro([fx, -3, pies_z], [fx, 0, pies_z - 6], 1.2, 'rojo')
    # Garras colgando
    for d in (-3, 0, 3):
        esfera([fx + d, 0.5, pies_z - 7], 1.5, 'rojo')
# Soporte fino desde la base al vestido (para imprimir)
cilindro([0, 0, base_z + BASE], [0, 0, vest_bajo + 2], 1.5, 'gris')

# --- El vestido (con estrellas por todo, como en el dibujo) ---
vest_ancho_bajo = 18
vest_ancho_alto = 8

bandas = [
    (0.00, 0.15, 'gris'),
    (0.15, 0.17, 'blanco'),
    (0.17, 0.85, 'gris'),
    (0.85, 0.87, 'blanco'),
    (0.87, 1.00, 'gris'),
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
        # Cortar la parte de delante (y < 0) para que el vestido esté abierto
        mask = ring.vertices[:, 1] < -r * 0.25
        ring.update_vertices(mask=~mask)
        add(color, ring)

# Cuerpo/barriga con plumas que se ve por la abertura
for i in range(20):
    f = i / 19.0
    z_cuerpo = vest_bajo + 5 + f * (vest_alto - vest_bajo - 10)
    r_cuerpo = (vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)) * 0.35
    barriga = trimesh.creation.icosphere(subdivisions=2, radius=r_cuerpo)
    barriga.apply_scale([1, 0.4, 0.8])
    barriga.apply_translation([0, -r_cuerpo - 2, z_cuerpo])
    add('negro', barriga)

# Líneas doradas como bolitas
for tira_f in [0.15, 0.85]:
    z_t = vest_bajo + tira_f * (vest_alto - vest_bajo)
    r_t = vest_ancho_bajo + tira_f * (vest_ancho_alto - vest_ancho_bajo)
    n_bolas = int(r_t * 3)
    for i in range(n_bolas):
        th = i * 2 * np.pi / n_bolas
        x = r_t * np.cos(th)
        y = r_t * 0.6 * np.sin(th)
        esfera([x, y, z_t], 0.8, 'blanco')

# Estrellas SOLO por debajo de la línea baja y por encima de la alta
np.random.seed(99)
for _ in range(15):
    f = np.random.uniform(0.03, 0.13)
    z = vest_bajo + f * (vest_alto - vest_bajo)
    r_aqui = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
    th = np.random.uniform(0, 2 * np.pi)
    x = (r_aqui - 0.3) * np.cos(th)
    y = (r_aqui - 0.3) * 0.6 * np.sin(th)
    estrella5(x, y, z, 2.5, th, 'blanco')
for _ in range(15):
    f = np.random.uniform(0.88, 0.97)
    z = vest_bajo + f * (vest_alto - vest_bajo)
    r_aqui = vest_ancho_bajo + f * (vest_ancho_alto - vest_ancho_bajo)
    th = np.random.uniform(0, 2 * np.pi)
    x = (r_aqui - 0.3) * np.cos(th)
    y = (r_aqui - 0.3) * 0.6 * np.sin(th)
    estrella5(x, y, z, 2.5, th, 'blanco')

# --- La capa/manta VOLANDO detrás (como en el dibujo!) ---
for i in range(12):
    f = i / 11.0
    ang = f * 0.6 - 0.3
    z_capa = vest_alto - 5 + f * 15
    y_capa = 5 + f * 20
    ancho = 22 - f * 8
    grosor = 1.5
    capa = trimesh.creation.box([ancho * 2, grosor, 4])
    capa.apply_transform(rot(ang, [1, 0, 0]))
    capa.apply_translation([0, y_capa, z_capa])
    add('gris', capa)
# Capa decorada como el vestido: 2 líneas doradas + estrellas solo fuera
capa_z_bajo = vest_alto - 5
capa_z_alto = vest_alto + 10
capa_z_rango = capa_z_alto - capa_z_bajo
linea_abajo_z = capa_z_bajo + capa_z_rango * 0.15
for i in range(22):
    x = -22 + i * 2
    esfera([x, 6, linea_abajo_z], 1.0, 'blanco')
linea_arriba_z = capa_z_bajo + capa_z_rango * 0.85
for i in range(18):
    x = -18 + i * 2
    esfera([x, 20, linea_arriba_z], 1.0, 'blanco')
np.random.seed(55)
for _ in range(6):
    x = np.random.uniform(-18, 18)
    y_c = np.random.uniform(6, 10)
    z_c = np.random.uniform(capa_z_bajo + 1, linea_abajo_z - 0.5)
    estrella5(x, y_c, z_c, 1.8, np.random.uniform(0, 2*np.pi), 'blanco')
for _ in range(6):
    x = np.random.uniform(-16, 16)
    y_c = np.random.uniform(22, 25)
    z_c = np.random.uniform(linea_arriba_z + 0.5, capa_z_alto - 1)
    estrella5(x, y_c, z_c, 1.8, np.random.uniform(0, 2*np.pi), 'blanco')
# Manchas rojas: racimos de bolitas juntas, por los lados de la capa
np.random.seed(77)
manchas_pos = [(-16, 12, vest_alto+1), (14, 14, vest_alto+5),
               (-13, 22, vest_alto+7), (16, 20, vest_alto+3),
               (-10, 16, vest_alto+9), (11, 24, vest_alto+8)]
for mx, my, mz in manchas_pos:
    for _ in range(8):
        dx = np.random.uniform(-1.5, 1.5)
        dy = np.random.uniform(-1.5, 1.5)
        dz = np.random.uniform(-1.5, 1.5)
        esfera([mx+dx, my+dy, mz+dz], np.random.uniform(0.6, 1.4), 'rojo')

# --- ALAS: plumas anchas en abanico (como en el dibujo de Elora!) ---
manga_z = vest_alto - 2

for sx in (-1, 1):
    hombro_x = sx * (vest_ancho_alto + 2)

    # El ala: mismas plumas superpuestas, giradas hacia arriba
    ala_largo = 40
    ala_angulo = 0.5  # inclinación hacia arriba

    # Capa 1: plumas cortas (coberteras)
    for k in range(6):
        f = (k + 1) / 6.0
        dist = f * 18
        px = hombro_x + sx * dist * np.cos(ala_angulo)
        pz = manga_z + 4 + dist * np.sin(ala_angulo)
        pluma = trimesh.creation.icosphere(subdivisions=2, radius=5)
        pluma.apply_scale([1.8, 0.15, 1.0])
        pluma.apply_transform(rot(sx * ala_angulo, [0, 1, 0]))
        pluma.apply_translation([px, -1, pz])
        add('negro', pluma)

    # Capa 2: plumas medianas (secundarias)
    for k in range(7):
        f = (k + 1) / 7.0
        dist = f * 30
        px = hombro_x + sx * dist * np.cos(ala_angulo)
        pz = manga_z + dist * np.sin(ala_angulo)
        pluma = trimesh.creation.icosphere(subdivisions=2, radius=6)
        pluma.apply_scale([2.0, 0.15, 0.8])
        pluma.apply_transform(rot(sx * ala_angulo, [0, 1, 0]))
        pluma.apply_translation([px, -1.5, pz])
        add('negro', pluma)

    # Capa 3: plumas largas (primarias)
    for k in range(8):
        f = (k + 1) / 8.0
        dist = f * ala_largo
        px = hombro_x + sx * dist * np.cos(ala_angulo)
        pz = manga_z - 4 + dist * np.sin(ala_angulo)
        pluma = trimesh.creation.icosphere(subdivisions=2, radius=7)
        pluma.apply_scale([2.5, 0.15, 0.7])
        pluma.apply_transform(rot(sx * ala_angulo, [0, 1, 0]))
        pluma.apply_translation([px, -2, pz])
        add('negro', pluma)
        if k == 0 or k >= 6:
            esfera([px + sx * 5, -2, pz], 3.0, 'rojo')

    pass

# --- VESTIDO ABIERTO como capa: se separa por delante ---
abertura_z = vest_bajo + 0.5 * (vest_alto - vest_bajo)
abertura_r = vest_ancho_bajo + 0.5 * (vest_ancho_alto - vest_ancho_bajo)

# Las dos solapas del vestido abierto (se separan a los lados)
for i in range(8):
    f = i / 7.0
    z_sol = abertura_z - 10 + f * 20
    r_aqui = vest_ancho_bajo + ((z_sol - vest_bajo) / (vest_alto - vest_bajo)) * (vest_ancho_alto - vest_ancho_bajo)
    for sx2 in (-1, 1):
        solapa = trimesh.creation.box([6, 1.5, 3])
        solapa.apply_transform(rot(sx2 * 0.4, [0, 0, 1]))
        solapa.apply_translation([sx2 * (r_aqui * 0.3 + 3), -r_aqui * 0.55 - 2, z_sol])
        add('gris', solapa)

# 4 BRAZOS color cuerpo (negro) salen de la abertura en diagonal
# Fila de arriba: 2 brazos
# Brazo 1 arriba-izq (en diagonal): SIN sangre
b1_base = [-2, -abertura_r + 2, abertura_z + 4]
b1_codo = [-10, -abertura_r - 8, abertura_z + 10]
b1_mano = [-18, -abertura_r - 16, abertura_z + 14]
cilindro(b1_base, b1_codo, 1.8, 'negro')
cilindro(b1_codo, b1_mano, 1.5, 'negro')
esfera(b1_mano, 2.5, 'negro')
for d in range(4):
    ang = -0.3 + d * 0.2
    cilindro(b1_mano, [b1_mano[0]-np.cos(ang)*4, b1_mano[1]-2, b1_mano[2]+np.sin(ang)*4], 0.6, 'negro')

# Brazo 2 arriba-der (en diagonal): CON sangre en la mano entera 🩸
b2_base = [2, -abertura_r + 2, abertura_z + 4]
b2_codo = [10, -abertura_r - 8, abertura_z + 10]
b2_mano = [18, -abertura_r - 16, abertura_z + 14]
cilindro(b2_base, b2_codo, 1.8, 'negro')
cilindro(b2_codo, b2_mano, 1.5, 'negro')
esfera(b2_mano, 2.8, 'rojo')
for d in range(4):
    ang = -0.3 + d * 0.2
    punta = [b2_mano[0]+np.cos(ang)*4, b2_mano[1]-2, b2_mano[2]+np.sin(ang)*4]
    cilindro(b2_mano, punta, 0.6, 'rojo')
    esfera(punta, 1.0, 'rojo')

# Fila de abajo: 2 brazos
# Brazo 3 abajo-izq (en diagonal): CON sangre en la mano entera 🩸
b3_base = [-2, -abertura_r + 2, abertura_z - 4]
b3_codo = [-8, -abertura_r - 8, abertura_z - 10]
b3_mano = [-16, -abertura_r - 16, abertura_z - 14]
cilindro(b3_base, b3_codo, 1.8, 'negro')
cilindro(b3_codo, b3_mano, 1.5, 'negro')
esfera(b3_mano, 2.8, 'rojo')
for d in range(4):
    ang = -0.3 + d * 0.2
    punta = [b3_mano[0]-np.cos(ang)*4, b3_mano[1]-2, b3_mano[2]-np.sin(ang)*4]
    cilindro(b3_mano, punta, 0.6, 'rojo')
    esfera(punta, 1.0, 'rojo')

# Brazo 4 abajo-der (en diagonal): SIN sangre
b4_base = [2, -abertura_r + 2, abertura_z - 4]
b4_codo = [8, -abertura_r - 8, abertura_z - 10]
b4_mano = [16, -abertura_r - 16, abertura_z - 14]
cilindro(b4_base, b4_codo, 1.8, 'negro')
cilindro(b4_codo, b4_mano, 1.5, 'negro')
esfera(b4_mano, 2.5, 'negro')
for d in range(4):
    ang = -0.3 + d * 0.2
    cilindro(b4_mano, [b4_mano[0]+np.cos(ang)*4, b4_mano[1]-2, b4_mano[2]-np.sin(ang)*4], 0.6, 'negro')

# --- CROWEL ANIMAL DELANTE: el pájaro normal visible por delante ---
delante_y = -vest_ancho_bajo - 15  # bien por delante del vestido
crowel_z = vest_bajo + 0.45 * (vest_alto - vest_bajo)  # a media altura

# Cuerpo del pájaro normal (delante)
esfera([0, delante_y, crowel_z], 8, 'negro')
# Brillo
esfera([-3, delante_y - 3, crowel_z - 1], 2.5, 'gris', esc=(1, 0.5, 0.6))

# Cabeza del pájaro normal (delante, arriba del cuerpo)
crowel_cabeza_z = crowel_z + 12
esfera([0, delante_y, crowel_cabeza_z], 7, 'negro')
# Ojos normales (blancos con pupila, mirando abajo)
yF_n = delante_y - 6
esfera([-3, yF_n, crowel_cabeza_z + 1], 1.8, 'blanco')
esfera([-2.8, yF_n - 0.3, crowel_cabeza_z + 0.5], 1.0, 'negro')
esfera([3, yF_n, crowel_cabeza_z + 1], 1.8, 'blanco')
esfera([3.2, yF_n - 0.3, crowel_cabeza_z + 0.5], 1.0, 'negro')
# Pico
pico_n = trimesh.creation.cone(radius=2.5, height=6)
pico_n.apply_transform(rot(np.pi, [1, 0, 0]))
pico_n.apply_translation([0, yF_n - 1, crowel_cabeza_z - 4])
add('gris', pico_n)
# Cresta
for px, pz in [(-2, crowel_cabeza_z + 6), (0.5, crowel_cabeza_z + 8), (2.5, crowel_cabeza_z + 5.5)]:
    cono_n = trimesh.creation.cone(radius=1.3, height=4)
    cono_n.apply_translation([px, delante_y, pz])
    add('negro', cono_n)

# Brazos normales sujetando papeles (delante)
for sx in (-1, 1):
    manga_x = sx * 6
    punta_x = sx * 4
    cilindro([manga_x, delante_y, crowel_z + 2], [punta_x, delante_y - 8, crowel_z - 4], 2.5, 'gris')
    for k in range(3):
        esfera([punta_x + sx * 1, delante_y - 8.5, crowel_z - 4 + k * 1.5], 1.0, 'negro')

# Papeles
for i in range(3):
    papel = trimesh.creation.box([8, 0.3, 6])
    papel.apply_translation([0, delante_y - 9, crowel_z - 4 + i * 0.4])
    add('blanco', papel)

# Colgante de luna del Crowel normal (delante)
esfera([0, delante_y - 6, crowel_z + 6], 1.5, 'blanco')
esfera([0.6, delante_y - 5.8, crowel_z + 6.3], 1.0, 'negro')

# --- La cabeza negra (más grande, más amenazante) ---
cabeza_z = vest_alto + 10
cabeza_r = 11
esfera([0, 0, cabeza_z], cabeza_r, 'negro')

# Brillo
esfera([-4, -5, cabeza_z - 2], 3.5, 'gris', esc=(1, 0.5, 0.6))

# --- La cresta (más puntiaguda) ---
plumas_c = [(-3, 0, cabeza_z + 9), (0, 0, cabeza_z + 14), (3.5, 0, cabeza_z + 10), (5, 0, cabeza_z + 7)]
for px, py, pz in plumas_c:
    cono = trimesh.creation.cone(radius=2, height=7)
    cono.apply_translation([px, py, pz])
    add('negro', cono)

# --- ¡¡4 OJOS!! (rojos y amenazantes) ---
yF = -cabeza_r + 1.5
ojo_z = cabeza_z + 2

# Ojos de arriba (los grandes)
esfera([-4, yF, ojo_z + 2], 2.8, 'rojo')
esfera([-3.6, yF - 0.5, ojo_z + 2], 1.5, 'negro')
esfera([4, yF, ojo_z + 2], 2.8, 'rojo')
esfera([4.4, yF - 0.5, ojo_z + 2], 1.5, 'negro')

# Ojos de abajo (más pequeños)
esfera([-3, yF, ojo_z - 2], 2.0, 'rojo')
esfera([-2.7, yF - 0.5, ojo_z - 2], 1.1, 'negro')
esfera([3, yF, ojo_z - 2], 2.0, 'rojo')
esfera([3.3, yF - 0.5, ojo_z - 2], 1.1, 'negro')

# --- El pico (más grande y amenazante) ---
pico_z = cabeza_z - 4
pico = trimesh.creation.cone(radius=3.5, height=9)
pico.apply_transform(rot(np.pi, [1, 0, 0]))
pico.apply_translation([0, yF - 1, pico_z])
add('gris', pico)

# --- El colgante de luna (con sangre) ---
luna_z = vest_alto + 1
esfera([0, -9, luna_z], 2.0, 'blanco')
esfera([0.8, -8.6, luna_z + 0.5], 1.5, 'negro')
esfera([-0.5, -9.5, luna_z - 0.5], 1.0, 'rojo')  # gota de sangre

# ---------- Exportar ----------
escena = trimesh.Scene()
for n, l in P.items():
    for mm in l:
        mm.visual.face_colors = COL[n]; escena.add_geometry(mm)
escena.export(OUT + '/crowel-bloody.glb')
b = escena.bounds; print('medidas (mm):', np.round(b[1] - b[0], 1))
