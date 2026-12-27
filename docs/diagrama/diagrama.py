"""Genera el diagrama entidad-relación (diagrama-er.svg) del proyecto de festivales."""
import os
W, HEAD, ROW = 225, 26, 20
X = {"A": 10, "B": 297, "C": 592}
# altura a la que empieza cada tabla
Y = {"turno": 10, "uso_ia": 186, "favorito_artista": 282, "ruta": 360, "artista_genero": 500, "genero": 620,
     "miembro_festival": 10, "usuario": 246, "artista": 474, "actuacion": 690,
     "festival": 10, "favorito_festival": 246, "solicitud": 352, "escenario": 540, "registro_aforo": 730}
ANCHO, ALTO = 866, 900

# tabla: (columna, [(clave, campo, tipo)])
T = {
 "turno": ("A", [("PK","id","INT"),("FK","miembro_festival_id","INT"),("","zona","VARCHAR"),("","inicio","DATETIME"),("","fin","DATETIME")]),
 "miembro_festival": ("B", [("PK","id","INT"),("FK","usuario_id","INT"),("FK","festival_id","INT"),("","rol","ENUM")]),
 "festival": ("C", [("PK","id","INT"),("","nombre","VARCHAR"),("","descripcion","TEXT"),("","lugar","VARCHAR"),("","tipo_musica","VARCHAR"),("","fecha_inicio","DATE"),("","fecha_fin","DATE"),("","estado","ENUM")]),
 "uso_ia": ("A", [("PK FK","usuario_id","INT"),("PK","dia","DATE"),("","usos","INT")]),
 "favorito_artista": ("A", [("PK FK","usuario_id","INT"),("PK FK","artista_id","INT")]),
 "favorito_festival": ("C", [("PK FK","usuario_id","INT"),("PK FK","festival_id","INT")]),
 "ruta": ("A", [("PK FK","usuario_id","INT"),("PK FK","actuacion_id","INT")]),
 "usuario": ("B", [("PK","id","INT"),("","nombre","VARCHAR"),("","email","VARCHAR"),("","password_hash","VARCHAR"),("","rol","ENUM"),("","activo","BOOLEAN"),("","creado_en","DATETIME")]),
 "solicitud": ("C", [("PK","id","INT"),("FK","artista_id","INT"),("FK","festival_id","INT"),("","mensaje","TEXT"),("","estado","ENUM"),("","creada_en","DATETIME")]),
 "artista_genero": ("A", [("PK FK","artista_id","INT"),("PK FK","genero_id","INT")]),
 "artista": ("B", [("PK","id","INT"),("FK","usuario_id","INT"),("FK","creado_por","INT"),("","nombre","VARCHAR"),("","descripcion","TEXT"),("","necesidades_tecnicas","TEXT"),("","minutos_montaje","INT")]),
 "escenario": ("C", [("PK","id","INT"),("FK","festival_id","INT"),("","nombre","VARCHAR"),("","aforo","INT"),("","hora_apertura","TIME"),("","hora_cierre","TIME")]),
 "genero": ("A", [("PK","id","INT"),("","nombre","VARCHAR")]),
 "actuacion": ("B", [("PK","id","INT"),("FK","artista_id","INT"),("FK","escenario_id","INT"),("","inicio","DATETIME"),("","fin","DATETIME")]),
 "registro_aforo": ("C", [("PK","id","INT"),("FK","escenario_id","INT"),("FK","usuario_id","INT"),("","personas","INT"),("","registrado_en","DATETIME")]),
}
def caja(n):
    c, campos = T[n]
    return X[c], Y[n], X[c]+W, Y[n]+HEAD+ROW*len(campos)

LINEA = "#475569"; o = []
def marca(x, y, d, tipo):
    """d: hacia dónde sale la línea desde la tabla (izq, der, arr, aba)."""
    ux, uy = {"izq":(-1,0),"der":(1,0),"arr":(0,-1),"aba":(0,1)}[d]; px, py = -uy, ux
    pt = lambda a, b: f"{x+ux*a+px*b:.1f},{y+uy*a+py*b:.1f}"
    if tipo == "N":
        o.append(f'<path d="M{pt(0,-7)} L{pt(13,0)} L{pt(0,7)}" fill="none" stroke="{LINEA}" stroke-width="1.6"/>')
    else:
        o.append(f'<path d="M{pt(7,-7)} L{pt(7,7)}" stroke="{LINEA}" stroke-width="1.6"/>')
        if tipo == "01":
            cx, cy = pt(14,0).split(",")
            o.append(f'<circle cx="{cx}" cy="{cy}" r="4.5" fill="#fff" stroke="{LINEA}" stroke-width="1.6"/>')
def linea(puntos, d1, t1, d2, t2):
    o.append('<path d="M' + " L".join(f"{x},{y}" for x, y in puntos) + f'" fill="none" stroke="{LINEA}" stroke-width="1.6" stroke-linejoin="round"/>')
    marca(*puntos[0], d1, t1); marca(*puntos[-1], d2, t2)

def nota(x, texto):
    """Texto junto a las dos líneas que van de usuario a artista."""
    y = (caja("usuario")[3] + Y["artista"]) / 2 + 4
    o.append(f'<text x="{x}" y="{y}" font-family="Liberation Sans, Arial, sans-serif" font-size="12" fill="#334155">{texto}</text>')

A2, B1, B2, C1 = X["A"]+W, X["B"], X["B"]+W, X["C"]; C2 = C1+W
ca, cb, cc = X["A"]+W/2, X["B"]+W/2, X["C"]+W/2
b = lambda n: caja(n)[3]
def lado(a, b): return [(cc, caja(a)[3]), (cc, Y[b])]
linea([(A2,66),(B1,66)], "der","N","izq","1")                                   # turno - miembro_festival
linea([(B2,66),(C1,66)], "der","N","izq","1")                                   # miembro_festival - festival
linea([(cb,b("miembro_festival")),(cb,Y["usuario"])], "aba","N","arr","1")      # miembro_festival - usuario
linea(lado("festival", "favorito_festival"), "aba","1","arr","N")               # festival - favorito_festival
linea([(B2,282),(C1,282)], "der","1","izq","N")                                 # usuario - favorito_festival
linea([(C2,126),(836,126),(836,428),(C2,428)], "der","1","der","N")             # festival - solicitud
linea([(C2,96),(854,96),(854,596),(C2,596)], "der","1","der","N")               # festival - escenario
linea([(cb-75,b("usuario")),(cb-75,Y["artista"])], "aba","01","arr","01")       # usuario - artista (su cuenta)
linea([(cb+15,b("usuario")),(cb+15,Y["artista"])], "aba","01","arr","N")        # usuario - artista (quien lo añadió)
nota(cb-64, "su cuenta"); nota(cb+26, "creado por")
linea([(A2,222),(266,222),(266,262),(B1,262)], "der","N","izq","1")             # uso_ia - usuario
linea([(A2,318),(B1,318)], "der","N","izq","1")                                 # favorito_artista - usuario
linea([(A2,338),(272,338),(272,510),(B1,510)], "der","N","izq","1")             # favorito_artista - artista
linea([(A2,396),(B1,396)], "der","N","izq","1")                                 # ruta - usuario
linea([(A2,416),(256,416),(256,726),(B1,726)], "der","N","izq","1")             # ruta - actuacion
linea([(A2,536),(B1,536)], "der","N","izq","1")                                 # artista_genero - artista
linea([(ca,b("artista_genero")),(ca,Y["genero"])], "aba","N","arr","1")         # artista_genero - genero
linea([(cb,b("artista")),(cb,Y["actuacion"])], "aba","1","arr","N")             # artista - actuacion
linea([(C1,408),(572,408),(572,510),(B2,510)], "izq","N","der","1")             # solicitud - artista
linea([(C1,576),(572,576),(572,766),(B2,766)], "izq","1","der","N")             # escenario - actuacion
linea(lado("escenario", "registro_aforo"), "aba","1","arr","N")                 # escenario - registro_aforo
linea([(B2,330),(548,330),(548,806),(C1,806)], "der","1","izq","N")             # usuario - registro_aforo

F = 'font-family="Liberation Sans, Arial, sans-serif"'
for n, (_, campos) in T.items():
    x1, y1, x2, y2 = caja(n)
    o.append(f'<rect x="{x1}" y="{y1}" width="{W}" height="{y2-y1}" fill="#fff" stroke="#1e293b" stroke-width="1.5"/>')
    o.append(f'<rect x="{x1}" y="{y1}" width="{W}" height="{HEAD}" fill="#1e293b"/>')
    o.append(f'<text x="{x1+W/2}" y="{y1+18}" {F} font-size="15" font-weight="700" fill="#fff" text-anchor="middle">{n}</text>')
    for i, (k, campo, tipo) in enumerate(campos):
        y = y1+HEAD+ROW*i
        if i: o.append(f'<path d="M{x1} {y} H{x2}" stroke="#e2e8f0"/>')
        px = x1+7
        for c in k.split():
            color = "#b45309" if c == "PK" else "#1d4ed8"
            o.append(f'<text x="{px}" y="{y+14.5}" {F} font-size="11" font-weight="700" fill="{color}">{c}</text>'); px += 20
        nx = x1+30 if len(k) <= 2 else x1+50
        o.append(f'<text x="{nx}" y="{y+15}" {F} font-size="14" fill="#0f172a"{" font-weight=\"700\"" if "PK" in k else ""}>{campo}</text>')
        o.append(f'<text x="{x2-7}" y="{y+14.5}" {F} font-size="11" fill="#64748b" text-anchor="end">{tipo}</text>')

y = 880
def ley(x, t): o.append(f'<text x="{x}" y="{y+4.5}" {F} font-size="13" fill="#334155">{t}</text>')
for x, tipo, t in [(12,"1","uno"),(98,"01","cero o uno"),(230,"N","muchos")]:
    o.append(f'<path d="M{x} {y} h32" stroke="{LINEA}" stroke-width="1.6"/>'); marca(x+32, y, "izq", tipo)
    if tipo == "N": o.append(f'<path d="M{x+32} {y-8} v16" stroke="#1e293b" stroke-width="1.5"/>')
    ley(x+40, t)
o.append(f'<text x="352" y="{y+4}" {F} font-size="11" font-weight="700" fill="#b45309">PK</text>'); ley(372, "clave primaria")
o.append(f'<text x="482" y="{y+4}" {F} font-size="11" font-weight="700" fill="#1d4ed8">FK</text>'); ley(502, "clave foránea")
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ANCHO} {ALTO}" width="{ANCHO}" height="{ALTO}"><rect width="100%" height="100%" fill="#fff"/>' + "".join(o) + "</svg>"
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "diagrama-er.svg"), "w").write(svg)
