"""Build the Gleis 2 subway station in Blender and export it as a GLB for Three.js.

Run inside Blender's Python (the MCP tool does this):
    exec(open(r"E:\assets\3d\blender\build_station.py", encoding="utf-8").read())

Blender axes: +X = platform -> tracks, +Y = along the platform toward the far tunnel, +Z = up.
glTF export converts that to Three.js (+X, +Z up, -Y forward).
"""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

ROOT = r"E:\assets\3d"
GLB_OUT = os.path.join(ROOT, "public", "models", "subway-station.glb")
BLEND_OUT = os.path.join(ROOT, "blender", "subway-station.blend")
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)

# ---------------------------------------------------------------------------
# Scene reset
# ---------------------------------------------------------------------------
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for datablocks in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.curves):
    for block in list(datablocks):
        datablocks.remove(block)
for coll in list(bpy.data.collections):
    bpy.data.collections.remove(coll)

scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0
COLL = bpy.data.collections.new("SubwayStation")
scene.collection.children.link(COLL)

# ---------------------------------------------------------------------------
# Materials (base values only; Three.js layers canvas textures on top by name)
# ---------------------------------------------------------------------------
def _srgb_to_linear(c):
    c = c / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _hex(h):
    h = h.lstrip("#")
    return tuple(_srgb_to_linear(int(h[i:i + 2], 16)) for i in (0, 2, 4))


# name: (hex, roughness, metallic, emission_hex, emission_strength, alpha)
PALETTE = {
    "Floor": ("#77756f", 0.78, 0.0, None, 0.0, 1.0),
    "EdgeStone": ("#b9b6ad", 0.55, 0.0, None, 0.0, 1.0),
    "SafetyStrip": ("#8a8a86", 0.70, 0.0, None, 0.0, 1.0),
    "Concrete": ("#6b6963", 0.92, 0.0, None, 0.0, 1.0),
    "ConcreteDark": ("#3a3936", 0.90, 0.0, None, 0.0, 1.0),
    "ConcreteCeiling": ("#66645d", 0.94, 0.0, None, 0.0, 1.0),
    "ConcreteBeam": ("#585650", 0.93, 0.0, None, 0.0, 1.0),
    "ConcreteEnd": ("#55534e", 0.92, 0.0, None, 0.0, 1.0),
    "TunnelDark": ("#161817", 0.96, 0.0, None, 0.0, 1.0),
    "Ballast": ("#34322f", 0.92, 0.0, None, 0.0, 1.0),
    "SleeperConcrete": ("#55524c", 0.90, 0.0, None, 0.0, 1.0),
    "RailSteel": ("#7a7c7d", 0.30, 0.90, None, 0.0, 1.0),
    "ThirdRailCover": ("#7a6b2c", 0.60, 0.0, None, 0.0, 1.0),
    "Brick": ("#6a4a3c", 0.90, 0.0, None, 0.0, 1.0),
    "WallTile": ("#193b3d", 0.30, 0.20, None, 0.0, 1.0),
    "WallTileTrim": ("#122c2e", 0.25, 0.30, None, 0.0, 1.0),
    "SignNavy": ("#14222e", 0.50, 0.10, None, 0.0, 1.0),
    "AdSurface": ("#d8d8d2", 0.35, 0.0, "#d8d8d2", 0.6, 1.0),
    "BoardCase": ("#0b0c0d", 0.45, 0.40, None, 0.0, 1.0),
    "MetalFrame": ("#24272a", 0.38, 0.70, None, 0.0, 1.0),
    "MetalLight": ("#8f9498", 0.30, 0.80, None, 0.0, 1.0),
    "CounterTop": ("#6f777b", 0.34, 0.55, None, 0.0, 1.0),
    "KioskBody": ("#1d272e", 0.50, 0.15, None, 0.0, 1.0),
    "KioskFascia": ("#121b20", 0.42, 0.20, None, 0.0, 1.0),
    "KioskDoor": ("#25414b", 0.50, 0.20, None, 0.0, 1.0),
    "KioskInterior": ("#343e40", 0.85, 0.0, None, 0.0, 1.0),
    "KioskFloor": ("#2b2e30", 0.75, 0.0, None, 0.0, 1.0),
    "ShelfWood": ("#6a4a2f", 0.70, 0.0, None, 0.0, 1.0),
    "Tray": ("#9ea3a3", 0.35, 0.60, None, 0.0, 1.0),
    "FridgeBack": ("#cfe7ee", 0.40, 0.0, "#bfe9ff", 2.0, 1.0),
    "FridgeLight": ("#e8f7ff", 0.30, 0.0, "#cdeeff", 4.0, 1.0),
    "Glass": ("#9fc4c6", 0.06, 0.0, None, 0.0, 0.24),
    "Fluorescent": ("#fff4dc", 0.40, 0.0, "#fff1d6", 6.0, 1.0),
    "WarmLight": ("#ffd59a", 0.40, 0.0, "#ffc57a", 4.0, 1.0),
    "Product_Red": ("#b9382d", 0.50, 0.0, None, 0.0, 1.0),
    "Product_Yellow": ("#e2ae2c", 0.50, 0.0, None, 0.0, 1.0),
    "Product_Green": ("#3c7e4a", 0.50, 0.0, None, 0.0, 1.0),
    "Product_Blue": ("#2f5f9d", 0.50, 0.0, None, 0.0, 1.0),
    "Product_White": ("#d9d8cf", 0.50, 0.0, None, 0.0, 1.0),
    "Product_Orange": ("#d06c2a", 0.50, 0.0, None, 0.0, 1.0),
    "Bakery": ("#b77a3c", 0.75, 0.0, None, 0.0, 1.0),
    "BakeryDark": ("#8b5525", 0.78, 0.0, None, 0.0, 1.0),
    "BenchWood": ("#4d3e30", 0.70, 0.0, None, 0.0, 1.0),
    "BenchMetal": ("#2d3337", 0.40, 0.70, None, 0.0, 1.0),
    "BinBody": ("#454b4f", 0.50, 0.50, None, 0.0, 1.0),
    "BinLid": ("#c86b22", 0.55, 0.20, None, 0.0, 1.0),
    "Person_Skin_1": ("#c99a7a", 0.80, 0.0, None, 0.0, 1.0),
    "Person_Skin_2": ("#8a5d43", 0.80, 0.0, None, 0.0, 1.0),
    "Person_Skin_3": ("#d9ad8f", 0.80, 0.0, None, 0.0, 1.0),
    "Person_Hair_Black": ("#151311", 0.85, 0.0, None, 0.0, 1.0),
    "Person_Hair_Pink": ("#c9b6b8", 0.85, 0.0, None, 0.0, 1.0),
    "Person_Hair_Gray": ("#77736d", 0.85, 0.0, None, 0.0, 1.0),
    "Person_Hair_Brown": ("#3d2b22", 0.85, 0.0, None, 0.0, 1.0),
    "Cloth_Black": ("#131516", 0.85, 0.0, None, 0.0, 1.0),
    "Cloth_Charcoal": ("#24272b", 0.80, 0.0, None, 0.0, 1.0),
    "Cloth_Peach": ("#c8aaa1", 0.85, 0.0, None, 0.0, 1.0),
    "Cloth_Red": ("#b33c26", 0.75, 0.0, None, 0.0, 1.0),
    "Cloth_Olive": ("#484a36", 0.85, 0.0, None, 0.0, 1.0),
    "Cloth_Beige": ("#9c876f", 0.85, 0.0, None, 0.0, 1.0),
    "Cloth_Jeans": ("#3f5268", 0.88, 0.0, None, 0.0, 1.0),
    "Cloth_Backpack": ("#2e3a33", 0.80, 0.0, None, 0.0, 1.0),
    "Cloth_Brown": ("#4a3527", 0.80, 0.0, None, 0.0, 1.0),
    "Shoe_Dark": ("#101112", 0.70, 0.0, None, 0.0, 1.0),
    "Phone": ("#0c0d10", 0.25, 0.40, None, 0.0, 1.0),
    "RedLight": ("#ff2a1f", 0.40, 0.0, "#ff1a12", 5.0, 1.0),
    "GreenLight": ("#3cff7a", 0.40, 0.0, "#26ff62", 3.0, 1.0),
}

MATS = {}


def mat(name):
    if name in MATS:
        return MATS[name]
    color, rough, metal, emit, emit_strength, alpha = PALETTE[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    rgb = _hex(color)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emit:
        ec = _hex(emit)
        bsdf.inputs["Emission Color"].default_value = (*ec, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    m.use_backface_culling = alpha >= 1.0
    m.diffuse_color = (*rgb, alpha)
    MATS[name] = m
    return m


# ---------------------------------------------------------------------------
# Mesh builder
# ---------------------------------------------------------------------------
class Builder:
    """Accumulates primitives into one named mesh with world-space or fitted UVs."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.uv = self.bm.loops.layers.uv.new("UVMap")
        self.mats = []
        self.mat_index = {}

    def _mi(self, name):
        if name not in self.mat_index:
            self.mat_index[name] = len(self.mats)
            self.mats.append(mat(name))
        return self.mat_index[name]

    def _uv_faces(self, faces, mode):
        if mode is None:
            return
        self.bm.normal_update()
        if mode == "fit":
            for f in faces:
                n = f.normal
                ax = max(range(3), key=lambda i: abs(n[i]))
                pairs = []
                for loop in f.loops:
                    c = loop.vert.co
                    if ax == 0:
                        u, v = (-c.y if n.x < 0 else c.y), c.z
                    elif ax == 1:
                        u, v = (-c.x if n.y > 0 else c.x), c.z
                    else:
                        u, v = c.x, (c.y if n.z >= 0 else -c.y)
                    pairs.append((loop, u, v))
                us = [p[1] for p in pairs]
                vs = [p[2] for p in pairs]
                umin, umax, vmin, vmax = min(us), max(us), min(vs), max(vs)
                du, dv = (umax - umin) or 1.0, (vmax - vmin) or 1.0
                for loop, u, v in pairs:
                    loop[self.uv].uv = ((u - umin) / du, (v - vmin) / dv)
        else:  # world metres
            for f in faces:
                n = f.normal
                ax = max(range(3), key=lambda i: abs(n[i]))
                for loop in f.loops:
                    c = loop.vert.co
                    if ax == 0:
                        u, v = c.y, c.z
                    elif ax == 1:
                        u, v = c.x, c.z
                    else:
                        u, v = c.x, c.y
                    loop[self.uv].uv = (u, v)

    def box(self, x0, x1, y0, y1, z0, z1, mat_name, uv="world"):
        cx, cy, cz = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2
        sx, sy, sz = abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)
        m = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
        res = bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        faces = {f for v in res["verts"] for f in v.link_faces}
        mi = self._mi(mat_name)
        for f in faces:
            f.material_index = mi
            f.smooth = False
        self._uv_faces(faces, uv)
        return faces

    def cylinder(self, p0, p1, r0, r1, mat_name, segments=12, smooth=True, uv="world"):
        p0, p1 = Vector(p0), Vector(p1)
        vec = p1 - p0
        depth = vec.length
        if depth < 1e-6:
            return set()
        center = (p0 + p1) / 2
        rot = Vector((0, 0, 1)).rotation_difference(vec.normalized()).to_matrix().to_4x4()
        m = Matrix.Translation(center) @ rot
        res = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=segments,
            radius1=r0, radius2=r1, depth=depth, matrix=m,
        )
        faces = {f for v in res["verts"] for f in v.link_faces}
        mi = self._mi(mat_name)
        for f in faces:
            f.material_index = mi
            f.smooth = bool(smooth and len(f.verts) == 4)
        self._uv_faces(faces, uv)
        return faces

    def sphere(self, center, scale, mat_name, u=14, v=9, smooth=True, rot=None):
        center = Vector(center)
        if isinstance(scale, (int, float)):
            scale = (scale, scale, scale)
        m = Matrix.Translation(center)
        if rot is not None:
            m = m @ rot.to_matrix().to_4x4() if hasattr(rot, "to_matrix") else m @ rot
        m = m @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
        res = bmesh.ops.create_uvsphere(
            self.bm, u_segments=u, v_segments=v, radius=1.0, matrix=m,
        )
        faces = {f for vert in res["verts"] for f in vert.link_faces}
        mi = self._mi(mat_name)
        for f in faces:
            f.material_index = mi
            f.smooth = smooth
        return faces

    def finish(self, name=None, location=(0, 0, 0), heading=0.0, scale=1.0, bevel=0.0):
        if name:
            self.name = name
        mesh = bpy.data.meshes.new(self.name)
        self.bm.normal_update()
        self.bm.to_mesh(mesh)
        self.bm.free()
        for m in self.mats:
            mesh.materials.append(m)
        obj = bpy.data.objects.new(self.name, mesh)
        COLL.objects.link(obj)
        obj.location = location
        obj.rotation_euler[2] = math.radians(heading)
        if isinstance(scale, (int, float)):
            scale = (scale, scale, scale)
        obj.scale = scale
        if bevel > 0:
            mod = obj.modifiers.new("SoftEdges", "BEVEL")
            mod.width = bevel
            mod.segments = 2
            mod.limit_method = "ANGLE"
            mod.angle_limit = math.radians(50)
        return obj


def box_obj(name, x0, x1, y0, y1, z0, z1, mat_name, uv="world", bevel=0.0):
    b = Builder(name)
    b.box(x0, x1, y0, y1, z0, z1, mat_name, uv=uv)
    return b.finish(bevel=bevel)


# Key dimensions
# Island platform with one track on each side: build_side() emits the trough,
# tiled wall, ad lightboxes and tunnel bore once per side, mirrored.
PLAT_X0, PLAT_X1 = -4.7, 4.7
TROUGH_W, WALL_T = 5.4, 0.35
OUTER_X = PLAT_X1 + TROUGH_W + WALL_T
PLAT_Y0, PLAT_Y1 = -28.0, 42.0
CEIL_Z = 4.45
BEAM_BOTTOM = 3.96
TRACK_Z = -1.1
BEAMS = [-27.5, -21.5, -14.5, -7.5, -0.5, 6.5, 13.5, 20.5, 27.5, 34.5, 41.5]
AD_YS = [-18.0, -11.0, -4.0, 3.0, 10.0, 17.0, 24.0, 31.0, 38.0]

# ---------------------------------------------------------------------------
# Platform slab
# ---------------------------------------------------------------------------
box_obj("Platform_Base", PLAT_X0, PLAT_X1, PLAT_Y0, PLAT_Y1, -1.15, 0.0, "ConcreteDark")
box_obj("Platform_Floor", PLAT_X0, PLAT_X1, PLAT_Y0, PLAT_Y1, 0.0, 0.018, "Floor")


def build_side(tag, sign):
    """Trough, tiled wall, ad lightboxes and tunnel bore for one side.

    tag is the name suffix, sign +1 for the +X side and -1 for the -X side.
    Local x is metres outward from the platform edge, so the mirrored side only
    flips the sign; every other dimension is shared.
    """
    base = 0 if sign > 0 else 9

    def bx(r0, r1):
        a, b = PLAT_X1 + r0, PLAT_X1 + r1
        return (-b, -a) if sign < 0 else (a, b)

    x0, x1 = bx(-0.28, 0.0)
    box_obj(f"Platform_EdgeStone_{tag}", x0, x1, PLAT_Y0, PLAT_Y1, 0.018, 0.028, "EdgeStone")
    x0, x1 = bx(-0.64, -0.40)
    box_obj(f"Platform_SafetyStrip_{tag}", x0, x1, PLAT_Y0, PLAT_Y1, 0.018, 0.027, "SafetyStrip")
    x0, x1 = bx(0.0, 0.04)
    box_obj(f"Platform_EdgeFace_{tag}", x0, x1, PLAT_Y0, PLAT_Y1, -1.10, -0.015, "ConcreteDark")

    x0, x1 = bx(0.0, TROUGH_W)
    box_obj(f"Track_Bed_{tag}", x0, x1, -44.0, 58.0, -1.3, TRACK_Z, "Ballast")

    sleepers = Builder(f"Track_Sleepers_{tag}")
    y = -43.6
    while y < 57.8:
        sleepers.box(*bx(1.75, 4.2), y - 0.13, y + 0.13, TRACK_Z, -1.0, "SleeperConcrete")
        y += 0.78
    sleepers.finish()

    for sub, rel in (("Inner", 2.28), ("Outer", 3.72)):
        rail = Builder(f"Rail_{sub}_{tag}")
        a, b = bx(rel - 0.065, rel + 0.065)
        rail.box(a, b, -44.0, 58.0, -0.90, -0.79, "RailSteel")
        a, b = bx(rel - 0.022, rel + 0.022)
        rail.box(a, b, -44.0, 58.0, -0.97, -0.90, "RailSteel")
        a, b = bx(rel - 0.11, rel + 0.11)
        rail.box(a, b, -44.0, 58.0, -1.0, -0.97, "RailSteel")
        rail.finish()

    x0, x1 = bx(4.60, 4.94)
    box_obj(f"ThirdRail_Cover_{tag}", x0, x1, -44.0, 58.0, -0.80, -0.62, "ThirdRailCover")

    x0, x1 = bx(TROUGH_W, TROUGH_W + WALL_T)
    box_obj(f"Track_Wall_{tag}", x0, x1, PLAT_Y0, PLAT_Y1, -1.3, CEIL_Z, "WallTile")

    pilasters = Builder(f"WallTile_Pilasters_{tag}")
    for yc in BEAMS:
        a, b = bx(TROUGH_W - 0.16, TROUGH_W)
        pilasters.box(a, b, yc - 0.28, yc + 0.28, -1.1, CEIL_Z, "WallTileTrim")
    pilasters.finish()

    # Strip light between the ad frames and the station name plates.
    a, b = bx(TROUGH_W - 0.12, TROUGH_W - 0.06)
    box_obj(f"Track_Wall_Lights_{tag}", a, b, PLAT_Y0, PLAT_Y1, 2.92, 3.06, "Fluorescent")

    conduits = Builder(f"Ceiling_Conduits_{tag}")
    a, b = bx(5.06, 5.14)
    conduits.box(a, b, PLAT_Y0, PLAT_Y1, 4.24, 4.32, "MetalFrame")
    a, b = bx(4.94, 5.00)
    conduits.box(a, b, PLAT_Y0, PLAT_Y1, 4.12, 4.18, "MetalFrame")
    conduits.finish()

    for i, yc in enumerate(AD_YS):
        a, b = bx(TROUGH_W - 0.18, TROUGH_W)
        box_obj(f"AdFrame_{base + i}", a, b, yc - 0.74, yc + 0.74, 0.48, 2.80, "MetalFrame")
        a, b = bx(TROUGH_W - 0.20, TROUGH_W - 0.17)
        box_obj(f"AdPanel_{base + i}", a, b, yc - 0.66, yc + 0.66, 0.57, 2.72, "AdSurface", uv="fit")
        a, b = bx(TROUGH_W - 0.20, TROUGH_W - 0.14)
        box_obj(f"WallPlate_{base + i}", a, b, yc - 0.90, yc + 0.90, 3.34, 3.68, "SignNavy", uv="fit")

    bores = (
        ("Far", (42.0, 42.3), (42.3, 58.0), (58.0, 58.25)),
        ("Near", (-28.3, -28.0), (-44.0, -28.3), (-44.25, -44.0)),
    )
    for label, header, bore, cap in bores:
        a, b = bx(0.0, TROUGH_W)
        box_obj(f"Tunnel_{label}_Header_{tag}", a, b, header[0], header[1], 3.4, 4.5, "ConcreteEnd")
        a, b = bx(-0.35, 0.0)
        box_obj(f"Tunnel_{label}_InnerWall_{tag}", a, b, bore[0], bore[1], -1.3, 3.4, "TunnelDark")
        a, b = bx(TROUGH_W, TROUGH_W + WALL_T)
        box_obj(f"Tunnel_{label}_OuterWall_{tag}", a, b, bore[0], bore[1], -1.3, 3.4, "TunnelDark")
        a, b = bx(-0.35, TROUGH_W + WALL_T)
        box_obj(f"Tunnel_{label}_Ceiling_{tag}", a, b, bore[0], bore[1], 3.4, 3.75, "TunnelDark")
        a, b = bx(-0.40, TROUGH_W + WALL_T + 0.05)
        box_obj(f"Tunnel_{label}_Cap_{tag}", a, b, cap[0], cap[1], -1.3, 3.8, "TunnelDark")


# ---------------------------------------------------------------------------
# Ceiling, beams, strip lights
# ---------------------------------------------------------------------------
box_obj("Ceiling_Slab", -OUTER_X, OUTER_X, PLAT_Y0, PLAT_Y1, CEIL_Z, 4.85, "ConcreteCeiling")
beams = Builder("Ceiling_Beams")
for yc in BEAMS:
    beams.box(-OUTER_X, OUTER_X, yc - 0.25, yc + 0.25, BEAM_BOTTOM, 4.46, "ConcreteBeam")
beams.finish()

LIGHT_YS = [-24.5, -18.0, -11.0, -4.0, 3.0, 10.0, 17.0, 24.0, 31.0, 38.0]
housings = Builder("CeilingLight_Housings")
diffusers = Builder("CeilingLight_Diffusers")
for yc in LIGHT_YS:
    housings.box(-2.15, 2.15, yc - 0.15, yc + 0.15, 4.42, 4.46, "MetalFrame")
    diffusers.box(-2.05, 2.05, yc - 0.10, yc + 0.10, 4.355, 4.425, "Fluorescent")
housings.finish()
diffusers.finish()

# ---------------------------------------------------------------------------
# Columns and platform ends
# ---------------------------------------------------------------------------
COL_NEAR = (-4.7, -3.50, -8.05, -6.95)
COL_MID = (-4.7, -3.80, 13.05, 13.95)
COL_FAR = (-4.7, -3.80, 27.05, 27.95)
for cname, (x0, x1, y0, y1) in (("Column_Near", COL_NEAR), ("Column_Mid", COL_MID), ("Column_Far", COL_FAR)):
    box_obj(cname, x0, x1, y0, y1, 0.0, CEIL_Z + 0.01, "Brick")
    box_obj(f"{cname}_Plinth", x0 - 0.02, x1 + 0.02, y0 - 0.02, y1 + 0.02, 0.0, 0.22, "ConcreteDark")

# Platform end walls
box_obj("Platform_End_Far", PLAT_X0, PLAT_X1, PLAT_Y1, PLAT_Y1 + 0.3, -0.3, 4.5, "ConcreteEnd")
box_obj("Platform_End_Near", PLAT_X0, PLAT_X1, PLAT_Y0 - 0.3, PLAT_Y0, -0.3, 4.5, "ConcreteEnd")
box_obj("Platform_End_Far_Door", -1.6, 0.5, PLAT_Y1 - 0.04, PLAT_Y1, 0.02, 2.25, "KioskDoor")
box_obj("Platform_End_Near_Door", -1.6, 0.5, PLAT_Y0, PLAT_Y0 + 0.04, 0.02, 2.25, "KioskDoor")

build_side("R", 1)
build_side("L", -1)

# ---------------------------------------------------------------------------
# Hanging departure board casing (clock and LED matrix are added in Three.js)
# ---------------------------------------------------------------------------
box_obj("DepartureBoard_Case", -3.80, -0.20, -7.05, -6.83, 3.04, 4.11, "BoardCase", bevel=0.028)
mounts = Builder("DepartureBoard_Mounts")
mounts.cylinder((-3.2, -6.94, 4.10), (-3.2, -6.94, 4.47), 0.03, 0.03, "MetalFrame", segments=10)
mounts.cylinder((-1.2, -6.94, 4.10), (-1.2, -6.94, 4.47), 0.03, 0.03, "MetalFrame", segments=10)
mounts.cylinder((1.2, -6.94, 3.96), (-0.2, -6.94, 3.96), 0.035, 0.035, "MetalFrame", segments=10)
mounts.finish()

box_obj("USign_Case", -2.75, -1.35, -2.06, -1.96, 2.62, 3.08, "BoardCase", bevel=0.02)
urods = Builder("USign_Mounts")
for rx in (-2.5, -1.6):
    urods.cylinder((rx, -2.01, 3.08), (rx, -2.01, 4.47), 0.022, 0.022, "MetalFrame", segments=8)
urods.finish()

EXIT_SIGNS = [(14.5, -0.8, "ExitSign_1"), (28.5, -0.8, "ExitSign_2")]
for yc, xc, tag in EXIT_SIGNS:
    box_obj(f"{tag}_Case", xc - 1.4, xc + 1.4, yc - 0.06, yc + 0.06, 2.92, 3.40, "BoardCase", bevel=0.02)
    rods = Builder(f"{tag}_Mounts")
    for rx in (xc - 1.1, xc + 1.1):
        rods.cylinder((rx, yc, 3.40), (rx, yc, 4.47), 0.022, 0.022, "MetalFrame", segments=8)
    rods.finish()

# ---------------------------------------------------------------------------
# Kiosk "Backwaren"
# ---------------------------------------------------------------------------
KX0, KX1 = -4.7, -2.55
KY0, KY1 = -5.6, 7.6
KTOP = 3.08

body = Builder("Kiosk_Body")
interior = Builder("Kiosk_Interior")
fascia = Builder("Kiosk_Fascia")
glass = Builder("Kiosk_Glass")
frames = Builder("Kiosk_Frames")
counters = Builder("Kiosk_CounterTops")
shelves = Builder("Kiosk_Shelves")
trays = Builder("Kiosk_Trays")
bakery = Builder("Kiosk_Bakery")
bakery_dark = Builder("Kiosk_BakeryDark")
lights = Builder("Kiosk_Lights")
fridge_shelves = Builder("Fridge_Shelves")

# Shell and roof / fascia
interior.box(KX0, KX0 + 0.10, KY0 + 0.12, KY1 - 0.12, 0.03, 2.5, "KioskInterior")
interior.box(KX0, KX1, KY0 + 0.1, KY1 - 0.1, 0.0, 0.03, "KioskFloor")
body.box(KX0, KX1, KY0, KY0 + 0.12, 0.0, 2.5, "KioskBody")
body.box(KX0, KX1, KY1 - 0.12, KY1, 0.0, 2.5, "KioskBody")
body.box(-2.66, KX1, KY0 + 0.12, -5.2, 0.0, 2.5, "KioskBody")
body.box(-2.66, KX1, 7.36, KY1 - 0.12, 0.0, 2.5, "KioskBody")
fascia.box(KX0 - 0.04, -2.44, KY0 - 0.04, KY1 + 0.04, 2.5, KTOP, "KioskFascia")

# Front base cabinets
for (y0, y1, top) in ((-5.2, -2.4, 0.80), (-2.4, 0.0, 0.90), (0.0, 2.2, 0.80), (5.7, 7.48, 0.80)):
    body.box(-2.74, KX1, y0, y1, 0.0, top, "KioskBody")
    body.box(-2.76, KX1, y0, y1, 0.0, 0.09, "MetalFrame")

# Fridge outer housing
body.box(-2.74, KX1, 2.2, 4.6, 0.0, 0.10, "KioskBody")
body.box(-2.74, KX1, 2.2, 4.6, 2.28, 2.5, "KioskBody")
body.box(-4.5, KX1, 2.18, 2.26, 0.08, 2.30, "KioskBody")
body.box(-4.5, KX1, 4.54, 4.62, 0.08, 2.30, "KioskBody")
body.box(-4.5, KX1, 2.18, 4.62, 2.22, 2.30, "KioskBody")
body.box(-4.5, KX1, 2.18, 4.62, 0.02, 0.10, "KioskBody")
body.box(-4.50, -4.40, 2.26, 4.54, 0.10, 2.22, "KioskInterior")
box_obj("Kiosk_FridgeBack", -4.45, -4.42, 2.27, 4.53, 0.12, 2.21, "FridgeBack")

# Staff door and opening headers
body.box(-2.68, KX1, 4.6, 5.7, 2.15, 2.5, "KioskBody")
box_obj("Kiosk_Door", -2.67, -2.61, 4.68, 5.62, 0.02, 2.15, "KioskDoor")
glass.box(-2.61, -2.592, 4.95, 5.35, 1.22, 1.82, "Glass")
body.box(-2.68, KX1, -2.4, 0.0, 2.30, 2.5, "KioskBody")

# Counter tops
counters.box(-2.90, -2.52, -5.24, -2.36, 0.80, 0.86, "CounterTop")
counters.box(-2.90, -2.52, -2.44, 0.04, 0.90, 0.96, "CounterTop")
counters.box(-2.90, -2.52, -0.04, 2.24, 0.80, 0.86, "CounterTop")
counters.box(-2.90, -2.52, 5.66, 7.50, 0.80, 0.86, "CounterTop")

# Glass display cases with trays of baked goods
DISPLAYS = [(-5.2, -2.4), (0.0, 2.2), (5.7, 7.48)]
base_z, top_z = 0.86, 1.68
for (y0, y1) in DISPLAYS:
    y0i, y1i = y0 + 0.03, y1 - 0.03
    glass.box(-2.87, -2.85, y0i, y1i, base_z, top_z, "Glass")
    glass.box(-2.59, -2.57, y0i, y1i, base_z, top_z, "Glass")
    glass.box(-2.87, -2.57, y0i, y0i + 0.015, base_z, top_z, "Glass")
    glass.box(-2.87, -2.57, y1i - 0.015, y1i, base_z, top_z, "Glass")
    glass.box(-2.87, -2.57, y0i, y1i, top_z - 0.015, top_z, "Glass")
    for py in (y0 + 0.025, y1 - 0.025, (y0 + y1) / 2):
        frames.box(-2.885, -2.845, py - 0.022, py + 0.022, base_z, top_z + 0.03, "MetalFrame")
    frames.box(-2.885, -2.845, y0 + 0.02, y1 - 0.02, top_z - 0.02, top_z + 0.035, "MetalFrame")
    frames.box(-2.885, -2.845, y0 + 0.02, y1 - 0.02, base_z, base_z + 0.035, "MetalFrame")

    tier_tops = [base_z + 0.015, 1.06, 1.26, 1.46]
    for tz in tier_tops:
        trays.box(-2.845, -2.595, y0 + 0.05, y1 - 0.05, tz - 0.015, tz, "Tray")
        span = (y1 - 0.20) - (y0 + 0.20)
        n = max(4, int(span / 0.24))
        for k in range(n):
            yc = y0 + 0.20 + (k + 0.5) * span / n
            for xi, xc in enumerate((-2.80, -2.69, -2.635)):
                zc = tz + 0.055 + (0.02 if xi == 1 else 0.0)
                use_dark = (k + xi + int(round(tz * 100))) % 3 == 0
                builder = bakery_dark if use_dark else bakery
                builder.sphere((xc, yc, zc), (0.062, 0.088, 0.052), "BakeryDark" if use_dark else "Bakery", u=8, v=5)

# Glass guard on the service counter
glass.box(-2.64, -2.62, -2.30, -0.10, 0.96, 1.50, "Glass")
for py in (-2.34, -1.20, -0.06):
    frames.box(-2.66, -2.60, py - 0.02, py + 0.02, 0.96, 1.52, "MetalFrame")
frames.box(-2.66, -2.60, -2.34, -0.06, 1.48, 1.53, "MetalFrame")

# Back shelves behind the counter
for tz in (0.95, 1.30, 1.65, 2.00):
    shelves.box(-4.64, -4.20, -5.3, 2.18, tz - 0.035, tz, "ShelfWood")
for py in (-5.3, -3.3, -2.4, -1.2, 0.0, 1.1, 2.18):
    shelves.box(-4.64, -4.22, py - 0.032, py + 0.032, 0.92, 2.36, "ShelfWood")

# Fridge shelf decks + cold light strips
for tz in (0.58, 1.00, 1.42, 1.84):
    fridge_shelves.box(-4.42, -2.64, 2.26, 4.54, tz - 0.03, tz, "Tray")
for ly in (2.30, 4.50):
    lights.box(-4.40, -4.36, ly - 0.025, ly + 0.025, 0.16, 2.2, "FridgeLight")
    lights.box(-2.69, -2.65, ly - 0.025, ly + 0.025, 0.16, 2.2, "FridgeLight")
lights.box(-4.40, -2.68, 2.26, 2.30, 2.15, 2.20, "FridgeLight")

# Fridge glass doors, frames and handles
glass.box(-2.645, -2.625, 2.28, 3.38, 0.10, 2.24, "Glass")
glass.box(-2.645, -2.625, 3.42, 4.52, 0.10, 2.24, "Glass")
for py in (2.25, 3.40, 4.55):
    frames.box(-2.69, -2.60, py - 0.035, py + 0.035, 0.06, 2.30, "MetalFrame")
frames.box(-2.69, -2.60, 2.24, 4.58, 2.24, 2.30, "MetalFrame")
frames.box(-2.69, -2.60, 2.24, 4.58, 0.05, 0.11, "MetalFrame")
frames.box(-2.70, -2.58, 3.43, 3.47, 1.02, 1.58, "MetalLight")
frames.box(-2.70, -2.58, 3.33, 3.37, 1.02, 1.58, "MetalLight")

# Products: bottles in the fridge and cartons on the back shelves
PRODUCT_COLORS = ["Red", "Yellow", "Green", "Blue", "White", "Orange"]
prod_builders = {c: Builder(f"Products_{c}") for c in PRODUCT_COLORS}
DECKS = [0.12, 0.58, 1.00, 1.42, 1.84]
for di, dz in enumerate(DECKS):
    for ri, x in enumerate((-4.2, -3.78, -3.36, -2.94)):
        for ci in range(9):
            yc = 2.44 + ci * 0.235
            color = PRODUCT_COLORS[(di * 2 + ri * 3 + ci) % len(PRODUCT_COLORS)]
            h = 0.25 + 0.03 * ((ci + ri) % 3)
            b = prod_builders[color]
            b.cylinder((x, yc, dz), (x, yc, dz + h), 0.052, 0.052, f"Product_{color}", segments=9, uv=None)
            b.cylinder((x, yc, dz + h), (x, yc, dz + h + 0.035), 0.026, 0.022, "Product_White", segments=7, uv=None)
for si, tz in enumerate((0.95, 1.30, 1.65, 2.00)):
    for k in range(34):
        yc = -5.16 + k * 0.212
        color = PRODUCT_COLORS[(k * 2 + si) % len(PRODUCT_COLORS)]
        b = prod_builders[color]
        zc = tz + 0.12
        b.box(-4.51, -4.33, yc - 0.075, yc + 0.075, zc - 0.105, zc + 0.105, f"Product_{color}", uv="fit")
for b in prod_builders.values():
    b.finish()

# Warm interior strips + under-fascia light line
lights.box(-4.05, -2.95, -4.95, -2.7, 2.44, 2.48, "WarmLight")
lights.box(-4.05, -2.95, -1.9, 0.8, 2.44, 2.48, "WarmLight")
lights.box(-4.05, -2.95, 1.2, 4.3, 2.44, 2.48, "WarmLight")
lights.box(-4.05, -2.95, 5.0, 7.25, 2.44, 2.48, "WarmLight")
lights.box(-2.66, -2.50, -5.45, 7.45, 2.455, 2.50, "WarmLight")
for yc in (-3.8, -1.2, 1.1, 3.4, 4.75, 6.55):
    frames.box(-2.93, -2.50, yc - 0.025, yc + 0.025, 2.44, 2.50, "MetalFrame")

# Coffee machine on the back counter
coffee = Builder("Kiosk_CoffeeMachine")
coffee.box(-4.36, -4.12, -1.95, -1.38, 0.96, 1.48, "MetalLight")
coffee.box(-4.13, -4.08, -1.88, -1.45, 1.06, 1.42, "MetalFrame")
coffee.box(-4.37, -4.10, -1.92, -1.41, 1.48, 1.54, "MetalFrame")
coffee.box(-4.135, -4.12, -1.84, -1.50, 1.35, 1.38, "RedLight")
coffee.finish()

for b in (body, interior, fascia, glass, frames, counters, shelves, trays, bakery, bakery_dark, lights, fridge_shelves):
    b.finish()

# ---------------------------------------------------------------------------
# Benches and bin
# ---------------------------------------------------------------------------
bench_wood = Builder("Benches_Wood")
bench_metal = Builder("Benches_Metal")
for yc in (18.4, 23.4):
    half = 1.1
    for xc in (-4.63, -4.52, -4.41, -4.30, -4.19):
        bench_wood.box(xc - 0.045, xc + 0.045, yc - half, yc + half, 0.44, 0.49, "BenchWood")
    for zc in (0.62, 0.74, 0.86, 0.98):
        bench_wood.box(-4.69, -4.63, yc - half, yc + half, zc - 0.045, zc + 0.045, "BenchWood")
    for sy in (yc - half + 0.14, yc + half - 0.14):
        bench_metal.box(-4.56, -4.52, sy - 0.035, sy + 0.035, 0.0, 0.44, "BenchMetal")
        bench_metal.box(-4.68, -4.16, sy - 0.035, sy + 0.035, 0.40, 0.44, "BenchMetal")
        bench_metal.box(-4.69, -4.65, sy - 0.035, sy + 0.035, 0.44, 0.92, "BenchMetal")
bench_wood.finish()
bench_metal.finish()

bin_b = Builder("TrashBin")
bin_b.cylinder((-4.25, 10.8, 0.03), (-4.25, 10.8, 0.78), 0.23, 0.25, "BinBody", segments=16, uv=None)
bin_b.cylinder((-4.25, 10.8, 0.78), (-4.25, 10.8, 0.87), 0.27, 0.27, "BinLid", segments=16, uv=None)
bin_b.cylinder((-4.25, 10.8, 0.0), (-4.25, 10.8, 0.03), 0.27, 0.27, "MetalFrame", segments=16, uv=None)
bin_b.finish()

# ---------------------------------------------------------------------------
# Commuters: stylised low-poly Berliners from simple primitives
# Local axes: +Y forward, +X right, +Z up; 1.75 m tall before scaling.
# ---------------------------------------------------------------------------
def build_commuter(name, x, y, heading, height, p):
    b = Builder(name)
    jacket, pants, skin = p["jacket"], p["pants"], p["skin"]
    hair, shoes = p["hair"], p.get("shoes", "Shoe_Dark")
    hat = p.get("hat")
    pose = p.get("pose", "down")

    # Legs and shoes
    for sx in (-0.11, 0.11):
        b.sphere((sx, 0.055, 0.07), (0.078, 0.155, 0.072), shoes, u=10, v=6)
        b.cylinder((sx, 0.0, 0.10), (sx, 0.0, 0.52), 0.066, 0.085, pants, segments=10, uv=None)
        b.cylinder((sx, 0.0, 0.50), (sx, 0.0, 0.92), 0.085, 0.105, pants, segments=10, uv=None)
    b.sphere((0, 0, 0.94), (0.215, 0.16, 0.15), pants, u=14, v=8)

    # Long coat skirt
    if p.get("long_coat"):
        b.cylinder((0, 0, 0.60), (0, 0, 1.01), 0.238, 0.222, jacket, segments=18, smooth=True, uv=None)

    # Puffer / coat body
    b.sphere((0, -0.005, 1.01), (0.245, 0.17, 0.215), jacket, u=16, v=9)
    b.sphere((0, 0.0, 1.18), (0.268, 0.188, 0.245), jacket, u=16, v=9)
    b.sphere((0, 0.0, 1.34), (0.255, 0.18, 0.20), jacket, u=16, v=9)
    b.cylinder((0, 0, 1.42), (0, 0, 1.52), 0.09, 0.10, jacket, segments=16, smooth=True, uv=None)

    # Neck, head, nose, ears
    b.cylinder((0, 0, 1.48), (0, 0, 1.60), 0.052, 0.058, skin, segments=12, smooth=True, uv=None)
    b.sphere((0, 0.005, 1.65), (0.105, 0.115, 0.135), skin, u=16, v=10)
    b.sphere((0, 0.118, 1.635), (0.022, 0.035, 0.028), skin, u=8, v=5)
    for sx in (-0.103, 0.103):
        b.sphere((sx, 0.0, 1.65), (0.018, 0.025, 0.038), skin, u=8, v=5)

    # Headwear / hair
    if hat:
        b.cylinder((0, 0, 1.675), (0, 0, 1.745), 0.114, 0.114, hat, segments=16, smooth=True, uv=None)
        b.sphere((0, -0.005, 1.735), (0.118, 0.122, 0.092), hat, u=14, v=8)
    else:
        style = p.get("hair_style", "short")
        b.sphere((0, -0.015, 1.69), (0.112, 0.118, 0.10), hair, u=14, v=8)
        b.sphere((0, -0.062, 1.64), (0.098, 0.066, 0.085), hair, u=12, v=7)
        if style == "bun":
            b.sphere((0, -0.13, 1.705), (0.064, 0.058, 0.062), hair, u=12, v=7)
            for sx in (-0.088, 0.088):
                b.sphere((sx, -0.02, 1.63), (0.038, 0.07, 0.085), hair, u=10, v=6)

    # Scarf
    scarf = p.get("scarf")
    if scarf:
        b.cylinder((0, 0, 1.46), (0, 0, 1.55), 0.112, 0.108, scarf, segments=16, smooth=True, uv=None)
        b.box(-0.055, 0.055, 0.165, 0.20, 1.0, 1.42, scarf, uv=None)

    # Arms
    def arm(s, mode):
        shoulder = Vector((s * 0.255, 0.0, 1.40))
        if mode == "phone":
            if s > 0:
                elbow, hand = Vector((0.30, 0.09, 1.14)), Vector((0.12, 0.295, 1.285))
            else:
                elbow, hand = Vector((-0.30, 0.09, 1.15)), Vector((-0.015, 0.275, 1.29))
        elif mode == "phoneR" and s > 0:
            elbow, hand = Vector((0.30, 0.09, 1.14)), Vector((0.12, 0.295, 1.285))
        elif mode in ("pocket", "phoneR"):
            elbow, hand = Vector((s * 0.30, 0.02, 1.12)), Vector((s * 0.205, 0.05, 0.94))
        else:
            elbow, hand = Vector((s * 0.30, 0.02, 1.12)), Vector((s * 0.29, 0.07, 0.89))
        b.cylinder(shoulder, elbow, 0.086, 0.075, jacket, segments=12, smooth=True, uv=None)
        b.sphere(elbow, (0.078, 0.078, 0.078), jacket, u=12, v=7)
        b.cylinder(elbow, hand, 0.072, 0.060, jacket, segments=12, smooth=True, uv=None)
        hand_pos = hand + Vector((0.0, 0.012, -0.035))
        b.sphere(hand_pos, (0.05, 0.055, 0.07), skin, u=10, v=6)

    arm(-1, pose)
    arm(1, pose)
    if pose in ("phone", "phoneR"):
        b.box(0.052, 0.128, 0.315, 0.331, 1.265, 1.415, "Phone", uv=None)

    # Backpack
    backpack = p.get("backpack")
    if backpack:
        b.sphere((0, -0.225, 1.20), (0.20, 0.135, 0.28), backpack, u=16, v=9)
        b.sphere((0, -0.325, 1.13), (0.13, 0.065, 0.14), backpack, u=12, v=7)
        b.cylinder((0, -0.21, 1.46), (0, -0.21, 1.51), 0.035, 0.035, backpack, segments=8, uv=None)

    # Shoulder bag
    bag = p.get("bag")
    if bag:
        b.sphere((0.335, -0.02, 0.93), (0.085, 0.21, 0.18), bag, u=14, v=8)
        b.cylinder((-0.15, 0.03, 1.43), (0.30, 0.0, 0.99), 0.018, 0.018, bag, segments=8, uv=None)

    s = height / 1.75
    return b.finish(location=(x, y, 0.0), heading=heading, scale=(s, s, s))


COMMUTERS = [
    ("Commuter_A", -1.75, -8.85, -62, 1.80, dict(
        jacket="Cloth_Black", pants="Cloth_Peach", skin="Person_Skin_1", hair="Person_Hair_Black",
        hat="Cloth_Black", pose="phone", backpack="Cloth_Backpack")),
    ("Commuter_B", -0.95, -9.15, 126, 1.75, dict(
        jacket="Cloth_Charcoal", pants="Cloth_Black", skin="Person_Skin_3", hair="Person_Hair_Brown",
        hat="Cloth_Black", pose="pocket")),
    ("Commuter_C", 0.35, -6.80, -55, 1.64, dict(
        jacket="Cloth_Black", pants="Cloth_Black", skin="Person_Skin_2", hair="Person_Hair_Pink",
        hair_style="bun", pose="pocket", long_coat=True, scarf="Cloth_Charcoal")),
    ("Commuter_D", -0.95, 1.90, 100, 1.76, dict(
        jacket="Cloth_Red", pants="Cloth_Black", skin="Person_Skin_1", hair="Person_Hair_Black",
        hat="Cloth_Black", pose="pocket")),
    ("Commuter_E", 0.30, 4.90, 174, 1.82, dict(
        jacket="Cloth_Olive", pants="Cloth_Jeans", skin="Person_Skin_3", hair="Person_Hair_Gray",
        pose="down", bag="Cloth_Brown")),
    ("Commuter_F", 1.80, 10.80, -84, 1.67, dict(
        jacket="Cloth_Beige", pants="Cloth_Black", skin="Person_Skin_1", hair="Person_Hair_Black",
        hair_style="bun", pose="phoneR", long_coat=True, bag="Cloth_Brown")),
    ("Commuter_G", -1.20, 20.20, 25, 1.78, dict(
        jacket="Cloth_Charcoal", pants="Cloth_Jeans", skin="Person_Skin_2", hair="Person_Hair_Black",
        hat="Cloth_Black", pose="pocket")),
]
for cname, cx, cy, cheading, cheight, cp in COMMUTERS:
    build_commuter(cname, cx, cy, cheading, cheight, cp)

# ---------------------------------------------------------------------------
# Save .blend and export GLB
# ---------------------------------------------------------------------------
bpy.context.view_layer.update()
os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)
os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)

mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
total_verts = sum(len(o.data.vertices) for o in mesh_objs)
total_polys = sum(len(o.data.polygons) for o in mesh_objs)

bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
bpy.ops.export_scene.gltf(
    filepath=GLB_OUT,
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    check_existing=False,
)
print(f"STATION_BUILT objects={len(mesh_objs)} verts={total_verts} polys={total_polys} glb_bytes={os.path.getsize(GLB_OUT)}")



