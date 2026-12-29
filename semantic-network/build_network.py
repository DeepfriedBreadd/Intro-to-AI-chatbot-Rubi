"""Draws the Rubi semantic network: every concept is a bubble with one or two key words.

Run:  python build_network.py            ->  semantic-network.svg, semantic-network.png
                                             rebana-ubi-semantic-network.drawio (editable in draw.io)
      python build_network.py --related  ->  prints the chatbot `related` links derived from the arrows
Edit LABELS / EDGES / ORDER below to change the diagram. Black and white throughout.
"""
from html import escape
import math
import os
import subprocess
import sys

# id: short label (one or two key words)
LABELS = {
    "C": "Rebana Ubi",
    "inst": "Instrument", "mem": "Membranophone", "reb": "Rebana Family",
    "east": "East Coast", "name": "Ubi (Tuber)", "kel": "Kelantan", "arab": "Arab Traders",
    "size": "1 Metre", "deco": "State Crest",
    "face": "Drum Face", "body": "Body", "ring": "Rattan Ring", "wedge": "Wedges",
    "hide": "Buffalo Hide", "merbau": "Merbau Wood", "rattan": "Manau Rattan", "leban": "Leban Wood",
    "adiguru": "Adiguru Kraf", "mat": "Mat Yaacob", "mud": "Pak Mud", "kraft": "Kraftangan",
    "process": "Making", "steps": "Four Steps", "meng": "Mengambil",
    "fest": "Festivals", "heritage": "Heritage", "gel": "Gelanggang Seni", "pres": "Preservation",
    "museum": "Muzium Kraf", "groups": "Amok Perdana",
    "players": "Two Players", "hands": "Beater", "ens": "Ensemble", "rhythm": "Rhythms",
    "msg": "Messages", "tune": "Tuning",
}

# (from, to, relation): relations are one word or one hyphenated term
EDGES = [
    ("C", "reb", "is-a"), ("reb", "mem", "is-a"), ("mem", "inst", "is-a"),
    ("C", "kel", "originates-from"), ("kel", "east", "located-in"),
    ("C", "arab", "brought-by"), ("C", "name", "has-name"),
    ("C", "size", "has-size"), ("C", "deco", "decorated-with"),
    ("C", "face", "has-part"), ("C", "body", "has-part"), ("C", "ring", "has-part"), ("C", "wedge", "has-part"),
    ("face", "hide", "made-of"), ("body", "merbau", "made-of"), ("ring", "rattan", "made-of"), ("wedge", "leban", "made-of"),
    ("C", "adiguru", "made-by"), ("mat", "adiguru", "is-a"), ("mud", "adiguru", "is-a"), ("kraft", "adiguru", "appoints"),
    ("adiguru", "process", "performs"), ("process", "steps", "has-steps"), ("process", "meng", "includes"),
    ("C", "fest", "played-at"), ("fest", "gel", "held-at"), ("C", "heritage", "symbol-of"),
    ("heritage", "pres", "preserved-by"), ("pres", "museum", "includes"), ("pres", "groups", "supported-by"),
    ("C", "players", "played-by"), ("players", "hands", "strikes-with"),
    ("C", "ens", "played-in"), ("ens", "rhythm", "produces"), ("rhythm", "msg", "carried"),
    ("wedge", "tune", "used-for"),
]

# Which chatbot topic (KNOWLEDGE_BASE in knowledge.js) answers questions about each node.
NODE_TOPIC = {
    "C": "Overview", "inst": "Overview", "mem": "Overview", "reb": "Overview",
    "name": "Name and meaning", "arab": "History", "msg": "History",
    "kel": "Region", "east": "Region",
    "face": "Parts", "body": "Parts", "ring": "Parts", "wedge": "Parts",
    "hide": "Materials", "merbau": "Materials", "rattan": "Materials", "leban": "Materials",
    "size": "Size and weight", "deco": "Decoration",
    "process": "Making the drum", "steps": "Making the drum", "meng": "Making the drum",
    "adiguru": "Craftsmen", "mat": "Craftsmen", "mud": "Craftsmen", "kraft": "Craftsmen",
    "tune": "Tuning and sound", "players": "Playing technique", "hands": "Playing technique",
    "ens": "Rhythms", "rhythm": "Rhythms",
    "fest": "Performances and festivals", "gel": "Performances and festivals",
    "heritage": "Cultural significance", "pres": "Preservation",
    "museum": "Museums and collections", "groups": "Learning to play",
}
TOPIC_ORDER = ["Overview", "Name and meaning", "History", "Region", "Parts", "Materials", "Size and weight",
               "Making the drum", "Craftsmen", "Decoration", "Tuning and sound", "Playing technique", "Rhythms",
               "Performances and festivals", "Cultural significance", "Preservation", "Museums and collections",
               "Learning to play"]


def related_links():
    """Chatbot `related` links derived from the arrows: two topics are related when an
    arrow joins one of their nodes. Overview (the central node) is listed last."""
    links = {t: set() for t in TOPIC_ORDER}
    for a, b, _ in EDGES:
        ta, tb = NODE_TOPIC[a], NODE_TOPIC[b]
        if ta != tb:
            links[ta].add(tb)
            links[tb].add(ta)
    order = lambda t: (t == "Overview", TOPIC_ORDER.index(t))
    return {t: sorted(links[t], key=order) for t in TOPIC_ORDER}


if "--related" in sys.argv:
    import json
    print(json.dumps(related_links(), indent=1))
    sys.exit()

# ---------------------------------------------------------------- layout
# Rebana Ubi in the middle. Its 15 direct links sit evenly on an ellipse around it
# (clockwise from the top), ordered so that the branches with many children have
# leaf neighbours. Children sit further out along the same direction.
# The drawing is taller than wide so that it fills a portrait A4 page, and the text is
# large enough to read when the picture is shrunk to the page width.
ORDER = ["reb", "arab", "kel", "face", "body", "ring", "wedge", "deco",
         "players", "ens", "heritage", "fest", "size", "adiguru", "name"]
NODE_FS, CENTRE_FS, EDGE_FS = 26, 33, 23   # font sizes (px)
RX, RY = 400, 560               # ellipse for the first ring
STEP = 250                      # distance from a node to its children
SPREAD = 205                    # sideways gap between siblings
CHAR = 0.56                     # average Arial character width, as a share of the font size

children = {}
for a, b, _ in EDGES:
    parent, child = (b, a) if b == "adiguru" and a in ("mat", "mud", "kraft") else (a, b)
    children.setdefault(parent, []).append(child)

POS = {"C": (0.0, 0.0)}


def place_children(node, ux, uy):
    kids = children.get(node, [])
    tx, ty = -uy, ux                          # sideways direction
    x0, y0 = POS[node]
    for i, k in enumerate(kids):
        off = (i - (len(kids) - 1) / 2) * SPREAD
        POS[k] = (x0 + ux * STEP + tx * off, y0 + uy * STEP + ty * off)
        place_children(k, ux, uy)


for i, n in enumerate(ORDER):
    a = math.radians(-90 + i * 360 / len(ORDER))
    POS[n] = (RX * math.cos(a), RY * math.sin(a))
    d = math.hypot(POS[n][0] / RX, POS[n][1] / RY)
    ux, uy = POS[n][0] / RX ** 2, POS[n][1] / RY ** 2     # outward normal of the ellipse
    m = math.hypot(ux, uy)
    place_children(n, ux / m, uy / m)

# Placement (x, y in pixels, Rebana Ubi at 0, 0), which replaces the ellipse layout above.
# It is packed tightly, without overlaps, so that the words in the bubbles print at about
# 12 pt when the drawing fills the width of an A4 page.
MANUAL = {
    "C": (0, 0), "inst": (50, -586), "mem": (59, -435), "reb": (12, -241),
    "east": (256, -348), "name": (132, -312), "kel": (248, -185), "arab": (-111, -291),
    "size": (-241, -118), "deco": (139, 290), "face": (347, -124), "body": (321, -36),
    "ring": (261, 106), "wedge": (360, 340), "hide": (393, -314), "merbau": (401, 112),
    "rattan": (398, 250), "leban": (397, 508), "adiguru": (-264, -297), "mat": (-402, -445),
    "mud": (-465, -229), "kraft": (-392, -153), "process": (-236, -490), "steps": (-399, -603),
    "meng": (-77, -380), "fest": (-337, 97), "heritage": (-316, 195), "gel": (-398, -59),
    "pres": (-332, 355), "museum": (-203, 548), "groups": (-437, 510), "players": (-2, 347),
    "hands": (36, 516), "ens": (-112, 172), "rhythm": (-148, 324), "msg": (-121, 476),
    "tune": (167, 439),
}
POS = {k: (float(x), float(y)) for k, (x, y) in MANUAL.items()}


def text_lines(label):
    """One key word per line keeps the bubbles narrow. The centre stays on one line."""
    return [label] if label in (LABELS["C"], LABELS["size"]) else label.split(" ")


def fs(n):
    return CENTRE_FS if n == "C" else NODE_FS


def radii(n):
    """Half width and half height of the bubble around a node's words."""
    lines = text_lines(LABELS[n])
    w = max(len(l) for l in lines) * CHAR * fs(n)
    h = len(lines) * fs(n) * 1.15
    pad_x, pad_y = (22, 18) if n == "C" else (14, 12)
    return w / 2 + pad_x, h / 2 + pad_y


MARGIN = 12
R = {n: radii(n) for n in POS}
minx = min(x - R[n][0] for n, (x, y) in POS.items()); maxx = max(x + R[n][0] for n, (x, y) in POS.items())
miny = min(y - R[n][1] for n, (x, y) in POS.items()); maxy = max(y + R[n][1] for n, (x, y) in POS.items())
W = int(maxx - minx + 2 * MARGIN)
H = int(maxy - miny + 2 * MARGIN)
P = {k: (x - minx + MARGIN, y - miny + MARGIN) for k, (x, y) in POS.items()}


def boundary(n, ux, uy):
    """Distance from a bubble's centre to its edge in direction (ux, uy)."""
    rx, ry = R[n]
    return 1 / math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2)


def edge_points(a, b):
    (x1, y1), (x2, y2) = P[a], P[b]
    d = math.dist((x1, y1), (x2, y2))
    ux, uy = (x2 - x1) / d, (y2 - y1) / d
    ra, rb = boundary(a, ux, uy) + 2, boundary(b, ux, uy) + 4
    return x1 + ux * ra, y1 + uy * ra, x2 - ux * rb, y2 - uy * rb


LABEL_T = {   # where along an arrow its label sits (default halfway)
    ("C", "reb"): 0.47, ("reb", "mem"): 0.46, ("mem", "inst"): 0.46, ("C", "kel"): 0.63,
    ("kel", "east"): 0.42, ("C", "arab"): 0.63, ("C", "size"): 0.53, ("C", "deco"): 0.72,
    ("C", "ring"): 0.44, ("C", "wedge"): 0.7, ("body", "merbau"): 0.42, ("ring", "rattan"): 0.43,
    ("wedge", "leban"): 0.48, ("C", "adiguru"): 0.39, ("mat", "adiguru"): 0.45, ("mud", "adiguru"): 0.44,
    ("kraft", "adiguru"): 0.42, ("adiguru", "process"): 0.52, ("process", "steps"): 0.44, ("process", "meng"): 0.43,
    ("fest", "gel"): 0.41, ("C", "heritage"): 0.59, ("pres", "museum"): 0.65, ("C", "players"): 0.72,
    ("C", "ens"): 0.56, ("ens", "rhythm"): 0.48, ("rhythm", "msg"): 0.44, ("wedge", "tune"): 0.45,
}


def label_box(a, b, rel):
    x1, y1, x2, y2 = edge_points(a, b)
    t = LABEL_T.get((a, b), 0.5)
    lx, ly = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
    w = len(rel) * 0.5 * EDGE_FS + 10
    return lx, ly, w, EDGE_FS + 6


def check():
    """Report bubbles that overlap, arrows that pass through a bubble, and labels that touch a bubble or each other."""
    problems = []
    inside = lambda n, x, y, grow=0: ((x - P[n][0]) / (R[n][0] + grow)) ** 2 + ((y - P[n][1]) / (R[n][1] + grow)) ** 2 < 1
    ids = list(P)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            (xa, ya), (xb, yb) = P[a], P[b]
            if ((xa - xb) / (R[a][0] + R[b][0] + 10)) ** 2 + ((ya - yb) / (R[a][1] + R[b][1] + 10)) ** 2 < 1:
                problems.append(f"close: {a}-{b}")
    boxes = []
    for a, b, rel in EDGES:
        x1, y1, x2, y2 = edge_points(a, b)
        if math.dist((x1, y1), (x2, y2)) < 40:
            problems.append(f"short arrow {a}->{b}")
        for n in P:
            if n in (a, b):
                continue
            if any(inside(n, x1 + (x2 - x1) * t / 40, y1 + (y2 - y1) * t / 40, 4) for t in range(41)):
                problems.append(f"arrow {a}->{b} crosses {n}")
        lx, ly, w, h = label_box(a, b, rel)
        length = math.dist((x1, y1), (x2, y2))
        ux, uy = abs(x2 - x1) / length, abs(y2 - y1) / length
        hidden = min(w / max(ux, 1e-9), h / max(uy, 1e-9))      # part of the arrow under its label
        if length - hidden < 36:
            problems.append(f"label hides most of arrow {a}->{b}")
        for n in P:
            if any(inside(n, lx + dx * w / 2, ly + dy * h / 2, 2) for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                problems.append(f"label {rel} ({a}->{b}) touches {n}")
        boxes.append((lx, ly, w, h, rel))
    for i, (x1, y1, w1, h1, r1) in enumerate(boxes):
        for x2, y2, w2, h2, r2 in boxes[i + 1:]:
            if abs(x1 - x2) < (w1 + w2) / 2 + 4 and abs(y1 - y2) < (h1 + h2) / 2 + 2:
                problems.append(f"labels overlap: {r1} / {r2}")
    return problems


# ---------------------------------------------------------------- drawing
FONT = "Arial, Helvetica, sans-serif"

out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="{FONT}">',
       '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">'
       '<path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>',
       f'<rect width="{W}" height="{H}" fill="#fff"/>']
for a, b, rel in EDGES:
    x1, y1, x2, y2 = edge_points(a, b)
    out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#000" stroke-width="2.4" marker-end="url(#arrow)"/>')
for n, (x, y) in P.items():
    rx, ry = R[n]
    out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#fff" stroke="#000" stroke-width="{4 if n == "C" else 2.4}"/>')
    lines = text_lines(LABELS[n])
    size = fs(n)
    lh = size * 1.15
    top = y - (len(lines) - 1) * lh / 2 + size * 0.35
    for i, line in enumerate(lines):
        out.append(f'<text x="{x:.1f}" y="{top + i * lh:.1f}" text-anchor="middle" font-size="{size}" '
                   f'font-weight="{700 if n == "C" else 400}" fill="#000">{escape(line)}</text>')
for a, b, rel in EDGES:
    lx, ly, w, h = label_box(a, b, rel)
    out.append(f'<rect x="{lx - w/2:.1f}" y="{ly - h/2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="#fff"/>')
    out.append(f'<text x="{lx:.1f}" y="{ly + EDGE_FS * 0.35:.1f}" text-anchor="middle" font-size="{EDGE_FS}" font-style="italic" fill="#000">{escape(rel)}</text>')
out.append('</svg>')
with open("semantic-network.svg", "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("wrote semantic-network.svg", W, H)


def write_drawio(path):
    """The same network as a draw.io file: circles, straight arrows, black and white."""
    attr = lambda s: escape(s, quote=True)
    node_style = ("ellipse;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#000000;"
                  f"strokeWidth=2.4;fontColor=#000000;fontSize={NODE_FS};")
    centre_style = node_style.replace("strokeWidth=2.4", "strokeWidth=4").replace(f"fontSize={NODE_FS};", f"fontSize={CENTRE_FS};fontStyle=1;")
    edge_style = ("edgeStyle=none;html=1;endArrow=classic;endFill=1;strokeColor=#000000;strokeWidth=2.4;"
                  f"fontSize={EDGE_FS};fontStyle=2;fontColor=#000000;labelBackgroundColor=#FFFFFF;")
    cells = ['<mxCell id="0"/>', '<mxCell id="1" parent="0"/>',
]
    for n, (x, y) in P.items():
        rx, ry = R[n]
        value = "<br>".join(escape(l) for l in text_lines(LABELS[n]))
        cells.append(f'<mxCell id="{n}" value="{attr(value)}" style="{centre_style if n == "C" else node_style}" vertex="1" parent="1">'
                     f'<mxGeometry x="{x - rx:.0f}" y="{y - ry:.0f}" width="{2 * rx:.0f}" height="{2 * ry:.0f}" as="geometry"/></mxCell>')
    for i, (a, b, rel) in enumerate(EDGES):
        cells.append(f'<mxCell id="e{i}" value="{attr(rel)}" style="{edge_style}" edge="1" parent="1" source="{a}" target="{b}">'
                     f'<mxGeometry x="{2 * LABEL_T.get((a, b), 0.5) - 1:.2f}" relative="1" as="geometry"><mxPoint as="offset"/></mxGeometry></mxCell>')
    xml = (f'<mxfile host="app.diagrams.net"><diagram id="rubi-semantic-network" name="Semantic network">'
           f'<mxGraphModel dx="{W}" dy="{H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" '
           f'fold="1" page="1" pageScale="1" pageWidth="{W}" pageHeight="{H}" background="#FFFFFF" math="0" shadow="0">'
           f'<root>{"".join(cells)}</root></mxGraphModel></diagram></mxfile>')
    with open(path, "w", encoding="utf-8") as f:
        f.write(xml)
    print("wrote", path)


write_drawio("rebana-ubi-semantic-network.drawio")

edge = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if os.path.exists(edge):
    subprocess.run([edge, "--headless", "--disable-gpu", "--force-device-scale-factor=2.5", f"--window-size={W},{H}",
                    "--hide-scrollbars", "--screenshot=" + os.path.abspath("semantic-network.png"),
                    "file:///" + os.path.abspath("semantic-network.svg").replace("\\", "/")], check=True, capture_output=True)
    print("wrote semantic-network.png")

for p in check():
    print("CHECK", p)
