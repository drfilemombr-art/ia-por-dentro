"""IA POR DENTRO · EP03 · planos dos blocos 2–10 (Blender/Cycles).

Reaproveita o set e os fragmentos de blender/cena.py e acrescenta:
  mon     placa estática do monitor (125 %, para aproximações digitais sem perda) — blocos 2–4, 6b, 7–9
  livros  oito romances sobre a mesa (placa estática 125 %) — bloco 7
  b5      do fragmento "pac" ao vetor: matriz de valores ilustrativos — bloco 5
  b6      três planos paralelos (simplificação das camadas) com a luz vinda das posições anteriores — bloco 6
  b10     recuo do monitor até o posto de enfermagem — bloco 10

Uso: python3 blender/planos.py <plano> [--samples 12] [--scale 100]
Saída: out/planos/<plano>/fNNNN.png (quadros absolutos da linha do tempo) e anchors.json
(posição na tela, em px de 1080 × 1920, de pontos 3D nomeados — o Remotion compõe textos ali).
Quadros sem nenhuma mudança (câmera, foco e estado iguais ao anterior) são copiados, não renderizados.
"""
import argparse, json, math, os, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import cena
from cena import E, PITCH, RUNS, content_to_world, kelvin, mat_principled, mat_emit, new_obj, rounded_box, nodes, ramp, lerp, lerpv, smooth, ease_out, CYAN

ROOT = cena.ROOT
FPS = cena.FPS
def F(t): return round(t * FPS)

# ---------------------------------------------------------------------------
# Câmera do monitor (placa "mon") e a tela virtual onde o Remotion desenha
# ---------------------------------------------------------------------------
MON_LOOK = Vector((-0.2165, 0.0, 0.425))
MON_CAM = MON_LOOK + Vector((0.020, -0.350, -0.012))
CANVAS_W = 0.1969                 # metros da tela ↔ 1080 px do canvas
CANVAS_H = CANVAS_W * 1920 / 1080 # 9:16
def canvas_corners():
    cx, cz = MON_LOOK.x, MON_LOOK.z
    w, h = CANVAS_W / 2, CANVAS_H / 2
    y = -0.0006
    return {"tl": Vector((cx - w, y, cz + h)), "tr": Vector((cx + w, y, cz + h)),
            "br": Vector((cx + w, y, cz - h)), "bl": Vector((cx - w, y, cz - h))}

def set_cam(S, f, pos, look, focus=None, fstop=2.8):
    cam, tgt = S["cam"], S["target"]
    cam.location = pos; cam.keyframe_insert("location", frame=f)
    tgt.location = look; tgt.keyframe_insert("location", frame=f)
    cam.data.dof.focus_distance = focus if focus is not None else (look - pos).length
    cam.data.dof.keyframe_insert("focus_distance", frame=f)
    cam.data.dof.aperture_fstop = fstop; cam.data.dof.keyframe_insert("aperture_fstop", frame=f)

def key_hide(objs, f, hidden):
    for o in objs:
        o.hide_render = hidden; o.keyframe_insert("hide_render", frame=f)

def token_objs(S):
    return [*S["runs"], *S["tiles"], *S["ids"], *S["links"], *[m for _, m in S["marks"]]]

def key_monitor_on(S, f, on=True, bokeh=True):
    """Tela acesa (grafite), monitor visível, luzes da fase 'dentro' apagadas."""
    mon = S["monitor"]
    key_hide([o for o in mon if not o.name.startswith("bokeh_")], f, not on)
    key_hide([o for o in mon if o.name.startswith("bokeh_")], f, not (on and bokeh))
    for m in [S["screen_mat"]]:
        bs = [n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"][0]
        bs.inputs["Emission Strength"].default_value = 1.0 if on else 0.02
        bs.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
        mix = [n for n in m.node_tree.nodes if n.type == "MIX" and n.label == "pattern"][0]
        mix.inputs["Factor"].default_value = 0.0; mix.inputs["Factor"].keyframe_insert("default_value", frame=f)
    S["lmon"].data.energy = 6.0 if on else 0.0; S["lmon"].data.keyframe_insert("energy", frame=f)
    S["lp"].data.energy = 9.0; S["lp"].data.keyframe_insert("energy", frame=f)
    for L in (S["key_l"], S["rim_l"], S["fill_l"], S["sweep"]):
        L.data.energy = 0.0; L.data.keyframe_insert("energy", frame=f)
    key_hide([S["field"], *S["bars"], S["caret"]], f, True)

def add_warm_glint():
    """Pequena luz quente atrás da câmera, à esquerda: seu reflexo cai no canto superior esquerdo do vidro."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03, location=(-0.44, -0.875, 0.957))
    s = bpy.context.active_object; s.name = "reflexo_quente"
    s.data.materials.append(mat_emit("reflexo_quente", kelvin(2700), 40.0))
    s.visible_camera = False; s.visible_diffuse = False
    return s

# ---------------------------------------------------------------------------
# Plano "mon": placa estática do monitor
# ---------------------------------------------------------------------------
def plano_mon(S, args):
    f = 9000
    add_warm_glint()
    key_monitor_on(S, f, True)
    key_hide(token_objs(S), f, True)
    set_cam(S, f, MON_CAM, MON_LOOK, fstop=2.8)
    return [f], {"canvas": canvas_corners}, lambda f: ()

# ---------------------------------------------------------------------------
# Plano "livros": oito romances (bloco 7)
# ---------------------------------------------------------------------------
def plano_livros(S, args):
    f = 9100
    add_warm_glint()
    key_monitor_on(S, f, True)
    key_hide(token_objs(S), f, True)
    import random
    rnd = random.Random(8)
    covers = [(0.10, 0.035, 0.030), (0.020, 0.030, 0.045), (0.055, 0.050, 0.046), (0.018, 0.018, 0.020),
              (0.090, 0.075, 0.055), (0.030, 0.045, 0.040), (0.070, 0.022, 0.020), (0.040, 0.040, 0.045)]
    paper = mat_principled("miolo", (0.62, 0.58, 0.50), 0.7, bump_scale=3000, bump_strength=0.15)
    x = 0.40
    for i in range(8):
        th = rnd.uniform(0.026, 0.044); hgt = rnd.uniform(0.195, 0.235); dep = rnd.uniform(0.13, 0.15)
        cm = mat_principled(f"capa_{i}", covers[i], rnd.uniform(0.45, 0.65), coat=0.15, bump_scale=1500, bump_strength=0.08, noise_var=0.15)
        b = rounded_box(f"livro_{i}", th, dep, hgt, 0.0025, 3, [cm])
        b.location = (x + th / 2, -0.10, hgt / 2 + 0.0005); b.rotation_euler = (0, rnd.uniform(-0.03, 0.03), 0)
        # miolo (folhas) aparece no topo, recuado da capa
        pg = rounded_box(f"miolo_{i}", th * 0.86, dep * 0.95, 0.004, 0.0008, 2, [paper])
        pg.location = (x + th / 2 + 0.001, -0.098, hgt - 0.0015)
        x += th + rnd.uniform(0.0, 0.004)
    look = Vector((0.40 + (x - 0.40) / 2, -0.10, 0.11))
    lb = bpy.data.lights.new("luz_livros", "AREA"); lb.size = 0.35; lb.color = kelvin(3300); lb.energy = 7.0
    lo = new_obj("luz_livros", lb); lo.location = look + Vector((-0.30, -0.30, 0.30)); lo.rotation_euler = (math.radians(50), 0, math.radians(-45))
    lo.visible_camera = False
    set_cam(S, f, look + Vector((-0.06, -0.40, -0.03)), look, fstop=2.2)
    return [f], {"livros": lambda: {"topo": look + Vector((0, -0.08, 0.13)), "base": look + Vector((0, -0.08, -0.11))}}, lambda f: ()

# ---------------------------------------------------------------------------
# Plano "b5": vocabulário → ID → linha da matriz → vetores parecidos
# ---------------------------------------------------------------------------
B5 = dict(t0=75.90, t1=88.68, mov1=(80.30, 81.90), mov2=(82.10, 84.30), mov3=(85.30, 87.10), elo=(80.30, 81.30), reveal=(85.30, 86.60))
ROWS, COLS, CELL, GAPC = 11, 64, 0.0058, 0.0013
SEL = 4

def build_matrix(S):
    import random
    rnd = random.Random(15)
    pac = [r for r in RUNS if r["token"] == 0][0]
    x0 = pac["x"] - 0.07 * E
    y0 = -2 * PITCH - 1.55 * E - 0.010                  # abaixo da 3ª linha de IDs
    me = bpy.data.meshes.new("matriz"); bm = bmesh.new()
    val_l = bm.faces.layers.float.new("val"); sel_l = bm.faces.layers.float.new("sel"); fx_l = bm.faces.layers.float.new("fx")
    base = [rnd.gauss(0, 1) for _ in range(COLS)]      # padrão compartilhado (linhas "parecidas")
    for r in range(ROWS):
        own = [rnd.gauss(0, 1) for _ in range(COLS)]
        sim = max(0.0, 0.75 - 0.22 * abs(r - SEL))       # vizinhas da linha escolhida se parecem mais
        y = y0 - r * (CELL + GAPC * 1.6)
        for c in range(COLS):
            v = sim * base[c] + (1 - sim) * own[c]
            x = x0 + c * (CELL + GAPC)
            ret = bmesh.ops.create_cube(bm, size=1.0)
            vs = ret["verts"]
            bmesh.ops.scale(bm, vec=(CELL, CELL, 0.0012), verts=vs)
            bmesh.ops.translate(bm, vec=(x + CELL / 2, y - CELL / 2, -0.003), verts=vs)
            for fc in {fa for vv in vs for fa in vv.link_faces}:
                fc[val_l] = max(-1.8, min(1.8, v)) / 1.8; fc[sel_l] = 1.0 if r == SEL else 0.0
                fc[fx_l] = c / (COLS - 1)
    bm.to_mesh(me); bm.free()
    o = new_obj("matriz", me, parent=S["content"])
    m = bpy.data.materials.new("matriz"); nt = nodes(m)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); bs = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (0.02, 0.022, 0.026, 1); bs.inputs["Roughness"].default_value = 0.35
    bs.inputs["Coat Weight"].default_value = 0.6
    a_val = nt.nodes.new("ShaderNodeAttribute"); a_val.attribute_name = "val"
    a_sel = nt.nodes.new("ShaderNodeAttribute"); a_sel.attribute_name = "sel"
    a_fx = nt.nodes.new("ShaderNodeAttribute"); a_fx.attribute_name = "fx"
    rv = nt.nodes.new("ShaderNodeValue"); rv.name = "reveal"; rv.outputs[0].default_value = 0.0
    def M(op, a, b):
        n = nt.nodes.new("ShaderNodeMath"); n.operation = op
        for i, x in enumerate((a, b)):
            if isinstance(x, float): n.inputs[i].default_value = x
            else: nt.links.new(x, n.inputs[i])
        return n.outputs[0]
    # brilho em torno de um tom neutro: valor 0 → 0.55; positivos clareiam, negativos escurecem
    bright = M("ADD", M("MULTIPLY", a_val.outputs["Fac"], 0.45), 0.55)
    vis = M("MAXIMUM", a_sel.outputs["Fac"], M("MULTIPLY", rv.outputs[0], 0.55))
    vis = M("MAXIMUM", vis, 0.06)
    fade = M("POWER", M("SUBTRACT", 1.0, a_fx.outputs["Fac"]), 1.6)   # a linha continua: some para a direita ("…")
    stren = M("MULTIPLY", M("MULTIPLY", bright, vis), M("MULTIPLY", fade, 2.4))
    nt.links.new(stren, bs.inputs["Emission Strength"])
    bs.inputs["Emission Color"].default_value = (0.80, 0.86, 0.90, 1)
    nt.links.new(bs.outputs["BSDF"], out.inputs["Surface"])
    me.materials.append(m)
    row_y = y0 - SEL * (CELL + GAPC * 1.6) - CELL / 2
    # sublinhado ciano da linha escolhida + filete ID → linha
    rim = S["rim_mats"][0]
    und = rounded_box("linha_sel", COLS * (CELL + GAPC) * 0.62, 0.00035, 0.0004, 0.0, 1, [rim], parent=S["content"])
    und.location = (x0 + COLS * (CELL + GAPC) * 0.31, row_y - CELL / 2 - 0.0012, -0.0024)
    elo = rounded_box("elo_matriz", 0.00035, 1.0, 0.00035, 0.0, 1, [rim], parent=S["content"])
    return dict(obj=o, mat=m, x0=x0, y0=y0, row_y=row_y, und=und, elo=elo, pac=pac)

def plano_b5(S, args):
    add_warm_glint()
    M = build_matrix(S)
    pac = M["pac"]; tiles = S["tiles"]
    pac_cx = pac["x"] + pac["w"] / 2
    id_y = cena.TILE_BOT_CACHE if hasattr(cena, "TILE_BOT_CACHE") else None
    tile_bot = S["TILE_BOT"]
    id_y = tile_bot - 0.62 * E
    rv = M["mat"].node_tree.nodes["reveal"].outputs[0]
    frames = list(range(F(B5["t0"]), F(B5["t1"])))
    row_y = M["row_y"]
    # enquadramentos (coordenadas do conteúdo; z para a câmera)
    P0 = (content_to_world(pac_cx + 0.016, -0.55 * E, 0.0), 0.085)
    P1 = (content_to_world(M["x0"] + 0.045, row_y, 0.0), 0.120)
    P2 = (content_to_world(M["x0"] + 0.215, row_y, 0.0), 0.120)
    P3 = (content_to_world(M["x0"] + 0.150, row_y + 0.004, 0.0), 0.300)
    for f in frames:
        t = f / FPS
        key_monitor_on(S, f, False)
        key_hide([o for o in S["monitor"]], f, True)
        for L_, en in ((S["key_l"], 4.0), (S["rim_l"], 1.4), (S["fill_l"], 0.5)):   # luzes da fase "dentro", como na abertura
            L_.data.energy = en; L_.data.keyframe_insert("energy", frame=f)
        k1, k2, k3 = ramp(t, *B5["mov1"]), ramp(t, *B5["mov2"]), ramp(t, *B5["mov3"])
        look = lerpv(lerpv(lerpv(P0[0], P1[0], k1), P2[0], k2), P3[0], k3)
        dist = lerp(lerp(lerp(P0[1], P1[1], k1), P2[1], k2), P3[1], k3)
        side = lerp(0.0, -0.025, k1) * (1 - k3)     # leve deslocamento lateral: paralaxe entre as camadas
        pos = look + Vector((side, -dist, 0.004 * (1 - k3)))
        fo = (look - pos).length - lerp(-0.2 * E, 0.0, k1)      # no início, foco entre a placa e o ID
        set_cam(S, f, pos, look, focus=fo, fstop=lerp(6.3, 2.4, k1) if k3 == 0 else lerp(2.4, 4.0, k3))
        rv.default_value = ramp(t, *B5["reveal"]); rv.keyframe_insert("default_value", frame=f)
        # filete do ID até a linha da matriz
        e = ramp(t, *B5["elo"])
        top = id_y - 0.30 * E; bot = row_y + CELL / 2 + 0.001
        L = max(1e-5, (top - bot) * e)
        M["elo"].scale = (1, L, 1); M["elo"].location = (pac_cx, top - L / 2, -0.0016)
        M["elo"].keyframe_insert("scale", frame=f); M["elo"].keyframe_insert("location", frame=f)
        M["und"].scale = (max(1e-4, ramp(t, 81.3, 82.0)), 1, 1); M["und"].keyframe_insert("scale", frame=f)
        # os demais fragmentos ficam mais escuros quando a matriz entra (a atenção vai para a linha)
        for i, tm in enumerate(S["rim_mats"]):
            n = tm.node_tree.nodes["bsdf"]
            n.inputs["Emission Strength"].default_value = (1.6 if i == 0 else lerp(1.6, 0.35, ramp(t, 76.8, 77.6)))
            n.inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
    anchors = {"b5": lambda: {
        "pac": content_to_world(pac_cx, 0.45 * E, 0.004),
        "id": content_to_world(pac_cx, id_y - 0.1 * E, 0.0),
        "linha": content_to_world(M["x0"], row_y, 0.0),
        "linha_meio": content_to_world(M["x0"] + 0.12, row_y, 0.0),
        "linhas_baixo": content_to_world(M["x0"] + 0.12, row_y - 4 * (CELL + GAPC * 1.6), 0.0)}}
    sig = lambda f: (round(rv.default_value, 4),)
    return frames, anchors, None

# ---------------------------------------------------------------------------
# Plano "b6": três planos paralelos (camadas) e a luz das posições anteriores
# ---------------------------------------------------------------------------
B6 = dict(t0=88.68, t1=96.40, tilt=(88.95, 90.85), arcs=[(92.30, 93.20), (93.30, 94.05), (93.95, 94.75)], conn=[(93.15, 93.45), (93.95, 94.20)])
L_ORIGIN = Vector((6.0, 0.0, 0.0))   # longe do set: espaço abstrato, sem objetos do escritório

def plano_b6(S, args):
    import random
    rnd = random.Random(6)
    glass = bpy.data.materials.new("camada_vidro"); nt = nodes(glass)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); bs = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bs.inputs["Base Color"].default_value = (0.03, 0.05, 0.08, 1); bs.inputs["Roughness"].default_value = 0.25
    bs.inputs["Coat Weight"].default_value = 1.0; bs.inputs["Alpha"].default_value = 0.16
    nt.links.new(bs.outputs["BSDF"], out.inputs["Surface"])
    edge = mat_emit("camada_borda", (0.35, 0.45, 0.62), 0.6)
    cell_m = mat_principled("posicao", (0.012, 0.014, 0.018), 0.4, coat=0.8)
    rim_cur = S["rim_mats"][6]
    rim_old = mat_emit("posicao_borda", (0.55, 0.62, 0.70), 0.5)
    N, PITCH_X, DZ = 7, 0.034, 0.045
    layers, cells, arcs, conns = [], [], [], []
    arc_mats = []
    for k in range(3):
        y = L_ORIGIN.y + k * DZ                     # camadas empilhadas em profundidade (+y = para longe)
        slab = rounded_box(f"camada_{k}", (N + 1) * PITCH_X + 0.02, 0.0016, 0.060, 0.0008, 2, [glass, edge], bevel_mat_index=1)
        slab.location = (L_ORIGIN.x + (N + 1) * PITCH_X / 2 - PITCH_X / 2, y + 0.002, L_ORIGIN.z)
        layers.append(slab)
        row = []
        for i in range(N + 1):
            future = i == N
            c = rounded_box(f"pos_{k}_{i}", 0.026, 0.004, 0.026, 0.003, 3, [cell_m, rim_cur if i == N - 1 else rim_old], bevel_mat_index=1)
            c.location = (L_ORIGIN.x + i * PITCH_X, y - 0.001, L_ORIGIN.z)
            if future:  # posição futura: só o contorno, vazio
                c.hide_render = True
                fr = rounded_box(f"futuro_{k}", 0.026, 0.0006, 0.026, 0.0, 1, [rim_old])
                fr.location = c.location.copy(); fr.scale = (1, 1, 1)
                ring = fr.modifiers.new("vaz", "WIREFRAME"); ring.thickness = 0.0007
            row.append(c)
        cells.append(row)
        # arcos: das posições anteriores até a atual (N-1), com intensidades diferentes (ilustração)
        for i in range(N - 1):
            cu = bpy.data.curves.new(f"arco_{k}_{i}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.00045; cu.bevel_resolution = 2
            sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
            a = Vector((L_ORIGIN.x + i * PITCH_X, y - 0.004, L_ORIGIN.z + 0.014))
            b = Vector((L_ORIGIN.x + (N - 1) * PITCH_X, y - 0.004, L_ORIGIN.z + 0.014))
            h = 0.012 + 0.006 * (N - 1 - i)
            sp.bezier_points[0].co = a; sp.bezier_points[0].handle_right = a + Vector((0.004, 0, h)); sp.bezier_points[0].handle_left = a
            sp.bezier_points[1].co = b; sp.bezier_points[1].handle_left = b + Vector((-0.004, 0, h)); sp.bezier_points[1].handle_right = b
            w = [0.25, 0.4, 0.95, 0.55, 0.3, 0.8][i] * (0.8 + 0.4 * rnd.random())
            am = mat_emit(f"arco_{k}_{i}", (0.55, 0.92, 1.0), 0.0); cu.materials.append(am)
            o = new_obj(f"arco_{k}_{i}", cu); arcs.append((k, i, o, am, w))
        if k < 2:  # passagem para a próxima camada, na posição atual
            c2 = rounded_box(f"passa_{k}", 0.0007, DZ - 0.004, 0.0007, 0.0, 1, [mat_emit(f"passa_{k}", (0.55, 0.92, 1.0), 0.0)])
            c2.location = (L_ORIGIN.x + (N - 1) * PITCH_X, y + DZ / 2, L_ORIGIN.z - 0.016)
            conns.append(c2)
    # luz própria do espaço abstrato
    lk = bpy.data.lights.new("b6_chave", "AREA"); lk.size = 0.25; lk.color = kelvin(5600); lk.energy = 4.0
    kl = new_obj("b6_chave", lk); kl.location = L_ORIGIN + Vector((-0.10, -0.25, 0.35)); kl.rotation_euler = (math.radians(55), 0, math.radians(-20))
    lr = bpy.data.lights.new("b6_recorte", "AREA"); lr.size = 0.3; lr.color = (0.25, 0.4, 1.0); lr.energy = 3.0
    rl = new_obj("b6_recorte", lr); rl.location = L_ORIGIN + Vector((0.35, 0.35, 0.25)); rl.rotation_euler = (math.radians(-60), math.radians(30), 0)

    mid = L_ORIGIN + Vector(((N - 1) * PITCH_X / 2 + 0.01, DZ, 0.004))
    A_pos, A_look = L_ORIGIN + Vector(((N - 1) * PITCH_X / 2, -0.33, 0.0)), L_ORIGIN + Vector(((N - 1) * PITCH_X / 2, 0.0, 0.0))
    B_pos = mid + Vector((-0.19, -0.27, 0.15))
    frames = list(range(F(B6["t0"]), F(B6["t1"])))
    for f in frames:
        t = f / FPS
        key_monitor_on(S, f, False); key_hide(S["monitor"], f, True); key_hide(token_objs(S), f, True)
        k = ramp(t, *B6["tilt"])
        look = lerpv(A_look, mid, k); pos = lerpv(A_pos, B_pos, k)
        set_cam(S, f, pos, look, focus=(look - pos).length, fstop=lerp(4.0, 3.2, k))
        for (kk, i, o, am, w) in arcs:
            a = ramp(t, *B6["arcs"][kk])
            o.data.bevel_factor_end = max(0.0001, a); o.data.keyframe_insert("bevel_factor_end", frame=f)
            n = am.node_tree.nodes["Emission"]; n.inputs["Strength"].default_value = 6.0 * w * a
            n.inputs["Strength"].keyframe_insert("default_value", frame=f)
        for j, c2 in enumerate(conns):
            a = ramp(t, *B6["conn"][j]); n = c2.data.materials[0].node_tree.nodes["Emission"]
            n.inputs["Strength"].default_value = 8.0 * a; n.inputs["Strength"].keyframe_insert("default_value", frame=f)
    anchors = {"b6": lambda: {**{f"tok{i}": L_ORIGIN + Vector((i * PITCH_X, -0.004, -0.024)) for i in range(N)},
                              "futuro": L_ORIGIN + Vector((N * PITCH_X, -0.004, -0.024)),
                              **{f"camada{k}": L_ORIGIN + Vector((-PITCH_X * 0.9, k * DZ, 0.030)) for k in range(3)},
                              "atual": L_ORIGIN + Vector(((N - 1) * PITCH_X, -0.004, 0.034))}}
    return frames, anchors, None

# ---------------------------------------------------------------------------
# Plano "b10": recuo até o posto de enfermagem
# ---------------------------------------------------------------------------
B10 = dict(t0=155.40, t1=161.96, mov=(155.45, 159.0))

def plano_b10(S, args):
    add_warm_glint()
    desk = bpy.data.objects["mesa"]; desk.scale = (0.55, 0.42, 1); desk.location = (0, -0.03, 0)
    panel = mat_principled("balcao", (0.32, 0.31, 0.29), 0.55, coat=0.1, bump_scale=900, bump_strength=0.05)
    floor = mat_principled("piso_vinilico", (0.20, 0.21, 0.22), 0.28, coat=0.3, bump_scale=200, bump_strength=0.04, noise_var=0.3)
    wallm = mat_principled("parede_corredor", (0.36, 0.38, 0.39), 0.8)
    body = rounded_box("balcao", 2.2, 1.0, 1.0, 0.01, 3, [panel]); body.location = (0, -0.06, -0.502)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 3.0, -1.0)); fl = bpy.context.active_object; fl.scale = (8, 16, 1); fl.data.materials.append(floor)
    for sx in (-1.9, 1.9):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(sx, 3.0, 0.3), rotation=(0, math.pi / 2, 0))
        w = bpy.context.active_object; w.scale = (2.8, 16, 1); w.data.materials.append(wallm)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 3.0, 1.75)); ce = bpy.context.active_object; ce.scale = (8, 16, 1)
    ce.data.materials.append(mat_principled("forro", (0.30, 0.31, 0.32), 0.9))
    for i in range(7):  # luminárias do corredor
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.9 + i * 1.6, 1.74), rotation=(math.pi, 0, 0))
        lu = bpy.context.active_object; lu.scale = (0.28, 1.0, 1); lu.data.materials.append(mat_emit(f"luminaria_{i}", kelvin(4600), 5.0))
    # segundo posto ao longe, com monitor aceso (desfocado)
    b2 = rounded_box("balcao_2", 1.2, 0.6, 1.0, 0.01, 3, [panel]); b2.location = (1.15, 3.6, -0.5)
    m2 = rounded_box("monitor_2", 0.45, 0.02, 0.27, 0.004, 3, [mat_emit("tela_2", (0.20, 0.32, 0.42), 1.6)]); m2.location = (1.05, 3.55, 0.25)
    key_hide([o for o in bpy.data.objects if o.name.startswith("bokeh_")], 0, True)
    frames = list(range(F(B10["t0"]), F(B10["t1"])))
    end_look = Vector((-0.04, 0.0, 0.33)); end_pos = Vector((0.20, -0.86, 0.29))
    for f in frames:
        t = f / FPS
        key_monitor_on(S, f, True, bokeh=False)
        key_hide(token_objs(S), f, True)
        k = ramp(t, *B10["mov"])
        # trajetória com leve elevação no meio (grua), aceleração e desaceleração naturais
        pos = lerpv(MON_CAM, end_pos, k) + Vector((0, 0, 0.05 * math.sin(math.pi * k)))
        look = lerpv(MON_LOOK, end_look, smooth(min(1.0, k * 1.1)))
        set_cam(S, f, pos, look, focus=(MON_LOOK - pos).length, fstop=lerp(2.8, 2.0, k))
    return frames, {"canvas": canvas_corners}, None

# ---------------------------------------------------------------------------
PLANOS = {"mon": plano_mon, "livros": plano_livros, "b5": plano_b5, "b6": plano_b6, "b10": plano_b10}

def main():
    argv = sys.argv[1:]
    ap = argparse.ArgumentParser(); ap.add_argument("plano"); ap.add_argument("--samples", type=int, default=12)
    ap.add_argument("--scale", type=int, default=100); ap.add_argument("--frames", default="")
    args = ap.parse_args(argv)
    S = cena.build(args); cena.animate(S)
    frames, anchor_fns, _ = PLANOS[args.plano](S, args)
    if args.frames: frames = [f for f in frames if f in {int(x) for x in args.frames.split(",")}]
    sc = S["sc"]; sc.frame_end = max(sc.frame_end, max(frames) + 1)
    for ob in bpy.data.objects:  # keyframes por quadro: interpolação constante evita "deslizes" entre chaves esparsas
        ad = ob.animation_data
        if ad and ad.action:
            for fc in cena._fcurves(ad.action):
                if fc.data_path == "hide_render":
                    for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"
    outdir = os.path.join(ROOT, "out/planos", args.plano); os.makedirs(outdir, exist_ok=True)
    anchors = {}
    last_sig, last_file = None, None
    cam = S["cam"]
    for f in frames:
        t0 = time.time()
        sc.frame_set(f); cena.set_bodies(S, cena.NTOTAL - 1)
        dg = bpy.context.evaluated_depsgraph_get()
        # assinatura do quadro: câmera + foco + todos os valores animados neste quadro
        vals = [tuple(round(x, 5) for x in cam.matrix_world.translation), tuple(round(x, 5) for x in cam.matrix_world.to_euler()),
                round(cam.data.dof.focus_distance, 5), round(cam.data.dof.aperture_fstop, 3)]
        for idb in list(bpy.data.objects) + list(bpy.data.materials) + list(bpy.data.lights) + list(bpy.data.curves):
            ad = getattr(idb, "animation_data", None)
            if not ad:
                nt = getattr(idb, "node_tree", None); ad = nt.animation_data if nt else None
            if ad and ad.action:
                for fc in cena._fcurves(ad.action):
                    vals.append(round(fc.evaluate(f), 4))
            nt = getattr(idb, "node_tree", None)
            if nt and nt.animation_data and nt.animation_data.action:
                for fc in cena._fcurves(nt.animation_data.action): vals.append(round(fc.evaluate(f), 4))
        sig = hash(tuple(vals))
        # âncoras projetadas (px de 1080 × 1920)
        A = {}
        for group, fn in anchor_fns.items():
            for name, co in fn().items():
                p = world_to_camera_view(sc, cam, co); A[f"{group}.{name}"] = [round(p.x * 1080, 2), round((1 - p.y) * 1920, 2)]
        anchors[f] = A
        path = os.path.join(outdir, f"f{f:05d}.png")
        if os.path.exists(path) and os.path.getsize(path) > 0 and sig != last_sig:   # retomada: já renderizado
            last_sig, last_file = sig, path; print(f"quadro {f} já existe", flush=True); continue
        if sig == last_sig and last_file and os.path.exists(last_file):
            shutil.copy(last_file, path); print(f"quadro {f} = cópia", flush=True); continue
        sc.render.filepath = path; bpy.ops.render.render(write_still=True)
        last_sig, last_file = sig, path
        print(f"quadro {f} em {time.time() - t0:.1f}s", flush=True)
    json.dump({"plano": args.plano, "anchors": anchors}, open(os.path.join(outdir, "anchors.json"), "w"))
    os.makedirs(os.path.join(ROOT, "data/planos"), exist_ok=True)
    json.dump({"plano": args.plano, "anchors": anchors}, open(os.path.join(ROOT, "data/planos", f"{args.plano}.json"), "w"))

if __name__ == "__main__":
    main()
