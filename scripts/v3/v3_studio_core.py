"""Shared Blender 4.2.3 LTS Cycles Studio Core for Nha Hang Vui Ve v3.0.0.

Provides:
- Locked 2:1 isometric orthographic camera matching HTML5 Canvas 88x44px grid
- Cozy Toy Diorama + Hand-Painted Gouache Brush shader node group
- Warm thin Freestyle ink outlines (#3D281E)
- Grounded exact-dimension 3D modeling primitives (zero floating parts)
- 4-direction isometric rotation helper (0=SE/+X, 1=SW/-Y, 2=NW/-X, 3=NE/+Y)
"""
import math
import os
import bpy
import bmesh
from mathutils import Euler, Matrix, Vector

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
V3_DIR = os.path.join(ROOT_DIR, "assets", "v3")
BLENDER_DIR = os.path.join(V3_DIR, "blender")
RENDER_DIR = os.path.join(V3_DIR, "renders")
AUDIT_DIR = os.path.join(V3_DIR, "audit")
MASTER_BLEND = os.path.join(BLENDER_DIR, "master_studio.blend")

SQRT2 = math.sqrt(2.0)
SQRT3 = math.sqrt(3.0)
TILE_W = 88.0
TILE_H = 44.0
PX_PER_UNIT_X = TILE_W / SQRT2                 # 62.22539674 logical px / Blender X-cam unit
PX_PER_UNIT_Z = (SQRT3 / 2.0) * PX_PER_UNIT_X  # 53.88877434 logical px / Blender +Z unit


def hex_to_linear(hex_str: str, gain: float = 1.0) -> tuple[float, float, float, float]:
    s = (hex_str or "#D9B38C").strip().lstrip("#")
    if len(s) == 3:
        s = "".join(c * 2 for c in s)
    if len(s) != 6:
        return (0.72, 0.54, 0.38, 1.0)
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0

    def to_lin(c: float) -> float:
        c = max(0.0, min(1.0, c * gain))
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def shift_hex_linear(hex_str: str, factor: float = 0.66, warm_bias: bool = True) -> tuple[float, float, float, float]:
    r, g, b, _ = hex_to_linear(hex_str, 1.0)
    if warm_bias:
        return (
            max(0.0, min(1.0, r * factor * 1.07)),
            max(0.0, min(1.0, g * factor * 0.96)),
            max(0.0, min(1.0, b * factor * 0.87)),
            1.0,
        )
    return (max(0.0, min(1.0, r * factor)), max(0.0, min(1.0, g * factor)), max(0.0, min(1.0, b * factor)), 1.0)


def blend_hex(hex_a: str, hex_b: str, t: float) -> str:
    def parse(h: str) -> tuple[int, int, int]:
        s = (h or "#FFFFFF").strip().lstrip("#")
        if len(s) == 3:
            s = "".join(c * 2 for c in s)
        if len(s) != 6:
            return (220, 190, 160)
        return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))
    a = parse(hex_a)
    b = parse(hex_b)
    r = max(0, min(255, int(round(a[0] * (1.0 - t) + b[0] * t))))
    g = max(0, min(255, int(round(a[1] * (1.0 - t) + b[1] * t))))
    bl = max(0, min(255, int(round(a[2] * (1.0 - t) + b[2] * t))))
    return f"#{r:02X}{g:02X}{bl:02X}"


def configure_studio_scene(
    samples: int = 64,
    res_w: int = 256,
    res_h: int = 256,
    logical_w: float = 160.0,
    logical_h: float = 160.0,
    target_z: float = 0.55,
    line_thickness: float = 1.55,
    use_freestyle: bool = True,
    use_shadow_catcher: bool = True,
    threads: int = 0,
) -> tuple[float, float]:
    """Configure Cycles CPU + OpenImageDenoise + Warm Freestyle + Iso Camera.

    Returns (pivot_x_logical, pivot_y_logical) of world origin (0, 0, 0).
    """
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    if threads > 0:
        scene.render.threads_mode = "FIXED"
        scene.render.threads = threads
    else:
        scene.render.threads_mode = "AUTO"

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.volume_bounces = 0
    scene.cycles.sample_clamp_indirect = 5.0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False

    scene.render.use_persistent_data = True
    scene.render.film_transparent = True
    scene.render.resolution_x = res_w
    scene.render.resolution_y = res_h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 15

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.06
    scene.view_settings.gamma = 1.0

    # Warm dark brown Freestyle LineArt (#3D281E)
    scene.render.use_freestyle = use_freestyle
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = line_thickness
    vl = scene.view_layers[0]
    vl.use_freestyle = use_freestyle
    if use_freestyle:
        fs = vl.freestyle_settings
        fs.crease_angle = math.radians(118.0)
        fs.use_culling = True
        fs.use_smoothness = False
        while len(fs.linesets) > 0:
            fs.linesets.remove(fs.linesets[0])
        ls = fs.linesets.new("WarmInkLineArt")
        ls.select_silhouette = True
        ls.select_border = True
        ls.select_crease = True
        ls.select_contour = True
        ls.select_external_contour = True
        ls.select_edge_mark = True
        ls.select_material_boundary = False
        ls.select_suggestive_contour = False
        style = ls.linestyle
        style.color = hex_to_linear("#3D281E")[:3]
        style.alpha = 0.90
        style.thickness = line_thickness
        style.thickness_position = "CENTER"
        style.caps = "ROUND"
        style.chaining = "PLAIN"
        style.use_same_object = False
        style.use_chaining = True
        mod = style.thickness_modifiers.new("BrushTaper", "NOISE")
        mod.amplitude = line_thickness * 0.20
        mod.period = 46.0
        mod.blend = "MIX"
        mod.influence = 0.30

    setup_iso_camera(logical_w, logical_h, target_z)
    setup_studio_lighting()
    ensure_hand_painted_node_group()
    set_shadow_catcher(use_shadow_catcher)
    return (logical_w * 0.5, logical_h * 0.5 + target_z * PX_PER_UNIT_Z)


def setup_iso_camera(logical_w: float, logical_h: float, target_z: float) -> bpy.types.Object:
    cam_obj = bpy.data.objects.get("IsoCamera")
    if cam_obj is None:
        cam_data = bpy.data.cameras.new("IsoCamera")
        cam_obj = bpy.data.objects.new("IsoCamera", cam_data)
        bpy.context.scene.collection.objects.link(cam_obj)
    cam_data = cam_obj.data
    cam_data.type = "ORTHO"
    cam_data.sensor_fit = "HORIZONTAL"
    cam_data.ortho_scale = logical_w * SQRT2 / TILE_W
    cam_data.clip_start = 0.1
    cam_data.clip_end = 100.0
    dist = 18.0
    cam_obj.location = Vector((0.6123724 * dist, -0.6123724 * dist, target_z + 0.5 * dist))
    cam_obj.rotation_euler = Euler((math.radians(60.0), 0.0, math.radians(45.0)), "XYZ")
    bpy.context.scene.camera = cam_obj
    return cam_obj


def setup_studio_lighting() -> None:
    scene = bpy.context.scene
    if scene.world is None:
        scene.world = bpy.data.worlds.new("WarmCozyWorld")
    world = scene.world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = hex_to_linear("#FFF6E5")
    bg.inputs["Strength"].default_value = 0.62
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    for name in ("KeySun", "FillLight", "RimLight"):
        old = bpy.data.objects.get(name)
        if old:
            bpy.data.objects.remove(old, do_unlink=True)

    sun_data = bpy.data.lights.new("KeySun", type="SUN")
    sun_data.energy = 3.25
    sun_data.color = (1.0, 0.945, 0.85)
    sun_data.angle = math.radians(15.0)
    sun_obj = bpy.data.objects.new("KeySun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(40.0), math.radians(18.0), math.radians(24.0)), "XYZ")
    scene.collection.objects.link(sun_obj)

    fill_data = bpy.data.lights.new("FillLight", type="AREA")
    fill_data.energy = 115.0
    fill_data.color = (0.87, 0.935, 1.0)
    fill_data.size = 7.5
    fill_obj = bpy.data.objects.new("FillLight", fill_data)
    fill_obj.location = Vector((-6.0, -5.5, 5.5))
    fill_obj.rotation_euler = (Vector((0, 0, 0.5)) - fill_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(fill_obj)

    rim_data = bpy.data.lights.new("RimLight", type="AREA")
    rim_data.energy = 90.0
    rim_data.color = (1.0, 0.91, 0.76)
    rim_data.size = 6.0
    rim_obj = bpy.data.objects.new("RimLight", rim_data)
    rim_obj.location = Vector((-4.5, 6.5, 6.4))
    rim_obj.rotation_euler = (Vector((0, 0, 0.5)) - rim_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(rim_obj)


def set_shadow_catcher(enabled: bool, size: float = 12.0) -> None:
    plane = bpy.data.objects.get("ShadowCatcher")
    if enabled:
        if plane is None:
            bpy.ops.mesh.primitive_plane_add(size=size, location=(0.0, 0.0, -0.002))
            plane = bpy.context.active_object
            plane.name = "ShadowCatcher"
            plane.is_shadow_catcher = True
            plane.visible_glossy = False
        plane.hide_render = False
    elif plane is not None:
        plane.hide_render = True


def ensure_hand_painted_node_group() -> bpy.types.NodeTree:
    ng = bpy.data.node_groups.get("NG_HandPaintedBrush")
    if ng is not None:
        return ng

    ng = bpy.data.node_groups.new("NG_HandPaintedBrush", "ShaderNodeTree")
    ng.interface.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    for s_name, s_type, default in [
        ("Base Color", "NodeSocketColor", (0.85, 0.62, 0.42, 1.0)),
        ("Shadow Color", "NodeSocketColor", (0.52, 0.34, 0.22, 1.0)),
        ("Roughness", "NodeSocketFloat", 0.56),
        ("Metallic", "NodeSocketFloat", 0.0),
        ("Coat Weight", "NodeSocketFloat", 0.14),
        ("Subsurface", "NodeSocketFloat", 0.0),
        ("Brush Scale", "NodeSocketFloat", 7.5),
        ("Brush Bump", "NodeSocketFloat", 0.055),
        ("Emission Strength", "NodeSocketFloat", 0.0),
    ]:
        sock = ng.interface.new_socket(name=s_name, in_out="INPUT", socket_type=s_type)
        sock.default_value = default

    nodes = ng.nodes
    links = ng.links
    n_in = nodes.new("NodeGroupInput")
    n_out = nodes.new("NodeGroupOutput")

    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0, 2.2, 1.2)
    links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    noise_brush = nodes.new("ShaderNodeTexNoise")
    noise_brush.inputs["Detail"].default_value = 5.0
    noise_brush.inputs["Roughness"].default_value = 0.62
    noise_brush.inputs["Distortion"].default_value = 0.45
    links.new(mapping.outputs["Vector"], noise_brush.inputs["Vector"])
    links.new(n_in.outputs["Brush Scale"], noise_brush.inputs["Scale"])

    noise_mottle = nodes.new("ShaderNodeTexNoise")
    noise_mottle.inputs["Scale"].default_value = 2.6
    noise_mottle.inputs["Detail"].default_value = 2.0
    links.new(tex_coord.outputs["Object"], noise_mottle.inputs["Vector"])

    mix_brush = nodes.new("ShaderNodeMix")
    mix_brush.data_type = "RGBA"
    ramp_brush = nodes.new("ShaderNodeValToRGB")
    ramp_brush.color_ramp.elements[0].position = 0.28
    ramp_brush.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_brush.color_ramp.elements[1].position = 0.74
    ramp_brush.color_ramp.elements[1].color = (0.34, 0.34, 0.34, 1.0)
    links.new(noise_brush.outputs["Fac"], ramp_brush.inputs["Fac"])
    links.new(ramp_brush.outputs["Color"], mix_brush.inputs["Factor"])
    links.new(n_in.outputs["Base Color"], mix_brush.inputs["A"])
    links.new(n_in.outputs["Shadow Color"], mix_brush.inputs["B"])

    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 4
    ao.inputs["Distance"].default_value = 0.28
    links.new(mix_brush.outputs["Result"], ao.inputs["Color"])

    ramp_ao = nodes.new("ShaderNodeValToRGB")
    ramp_ao.color_ramp.elements[0].position = 0.22
    ramp_ao.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_ao.color_ramp.elements[1].position = 0.86
    ramp_ao.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    links.new(ao.outputs["AO"], ramp_ao.inputs["Fac"])

    mix_ao = nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    links.new(ramp_ao.outputs["Color"], mix_ao.inputs["Factor"])
    links.new(n_in.outputs["Shadow Color"], mix_ao.inputs["A"])
    links.new(mix_brush.outputs["Result"], mix_ao.inputs["B"])

    lw = nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.18
    mix_rim = nodes.new("ShaderNodeMix")
    mix_rim.data_type = "RGBA"
    mix_rim.blend_type = "SCREEN"
    mix_rim.inputs["B"].default_value = hex_to_linear("#FFF6DF")
    math_rim = nodes.new("ShaderNodeMath")
    math_rim.operation = "MULTIPLY"
    math_rim.inputs[1].default_value = 0.15
    links.new(lw.outputs["Facing"], math_rim.inputs[0])
    links.new(math_rim.outputs["Value"], mix_rim.inputs["Factor"])
    links.new(mix_ao.outputs["Result"], mix_rim.inputs["A"])

    rough_map = nodes.new("ShaderNodeMapRange")
    rough_map.inputs["To Min"].default_value = -0.07
    rough_map.inputs["To Max"].default_value = 0.07
    links.new(noise_mottle.outputs["Fac"], rough_map.inputs["Value"])

    rough_add = nodes.new("ShaderNodeMath")
    rough_add.operation = "ADD"
    rough_add.use_clamp = True
    links.new(n_in.outputs["Roughness"], rough_add.inputs[0])
    links.new(rough_map.outputs["Result"], rough_add.inputs[1])

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.011
    links.new(n_in.outputs["Brush Bump"], bump.inputs["Strength"])
    links.new(noise_brush.outputs["Fac"], bump.inputs["Height"])

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(mix_rim.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(rough_add.outputs["Value"], bsdf.inputs["Roughness"])
    links.new(n_in.outputs["Metallic"], bsdf.inputs["Metallic"])
    links.new(n_in.outputs["Coat Weight"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.18
    links.new(n_in.outputs["Subsurface"], bsdf.inputs["Subsurface Weight"])
    bsdf.inputs["Subsurface Scale"].default_value = 0.035
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(mix_rim.outputs["Result"], bsdf.inputs["Emission Color"])
    links.new(n_in.outputs["Emission Strength"], bsdf.inputs["Emission Strength"])

    links.new(bsdf.outputs["BSDF"], n_out.inputs["Shader"])
    return ng


_MAT_CACHE: dict[tuple, bpy.types.Material] = {}


def make_mat(
    hex_color: str,
    kind: str = "wood",
    alpha: float = 1.0,
    emission: float = 0.0,
) -> bpy.types.Material:
    key = (hex_color.upper(), kind, round(alpha, 2), round(emission, 2))
    cached = _MAT_CACHE.get(key)
    if cached is not None and cached.name in bpy.data.materials:
        return cached

    presets = {
        "wood":     (0.54, 0.00, 0.18, 0.00, 9.0, 0.065, 0.62),
        "ceramic":  (0.24, 0.00, 0.55, 0.06, 5.5, 0.025, 0.72),
        "fabric":   (0.76, 0.00, 0.04, 0.10, 12.0, 0.075, 0.65),
        "metal":    (0.26, 0.78, 0.35, 0.00, 6.5, 0.030, 0.58),
        "gold":     (0.22, 0.85, 0.45, 0.00, 6.0, 0.022, 0.60),
        "platinum": (0.16, 0.72, 0.80, 0.05, 5.0, 0.018, 0.74),
        "stone":    (0.64, 0.00, 0.10, 0.00, 8.5, 0.080, 0.64),
        "food":     (0.36, 0.00, 0.38, 0.24, 8.0, 0.050, 0.66),
        "broth":    (0.08, 0.00, 0.92, 0.35, 4.0, 0.015, 0.72),
        "skin":     (0.56, 0.00, 0.06, 0.14, 5.0, 0.012, 0.78),
        "hair":     (0.52, 0.00, 0.10, 0.00, 11.0, 0.035, 0.62),
        "eye":      (0.05, 0.00, 0.95, 0.00, 4.0, 0.005, 0.45),
        "foliage":  (0.62, 0.00, 0.08, 0.18, 10.0, 0.065, 0.62),
        "glass":    (0.06, 0.05, 0.90, 0.00, 3.0, 0.010, 0.78),
        "flame":    (0.20, 0.00, 0.00, 0.00, 5.0, 0.020, 0.80),
    }
    rough, metal, coat, subsurf, b_scale, b_bump, s_fac = presets.get(kind, presets["wood"])
    if kind == "flame" and emission == 0.0:
        emission = 1.6

    mat = bpy.data.materials.new(f"M_{kind}_{hex_color.lstrip('#')}_{len(_MAT_CACHE)}")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    grp = nt.nodes.new("ShaderNodeGroup")
    grp.node_tree = ensure_hand_painted_node_group()
    grp.inputs["Base Color"].default_value = hex_to_linear(hex_color)
    grp.inputs["Shadow Color"].default_value = shift_hex_linear(hex_color, s_fac, warm_bias=(kind != "platinum"))
    grp.inputs["Roughness"].default_value = rough
    grp.inputs["Metallic"].default_value = metal
    grp.inputs["Coat Weight"].default_value = coat
    grp.inputs["Subsurface"].default_value = subsurf
    grp.inputs["Brush Scale"].default_value = b_scale
    grp.inputs["Brush Bump"].default_value = b_bump
    grp.inputs["Emission Strength"].default_value = emission

    if alpha < 0.99:
        mix_t = nt.nodes.new("ShaderNodeMixShader")
        transp = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix_t.inputs["Fac"].default_value = alpha
        nt.links.new(transp.outputs["BSDF"], mix_t.inputs[1])
        nt.links.new(grp.outputs["Shader"], mix_t.inputs[2])
        nt.links.new(mix_t.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(grp.outputs["Shader"], out.inputs["Surface"])

    _MAT_CACHE[key] = mat
    return mat


def clear_scene_objects() -> None:
    keep = {"IsoCamera", "KeySun", "FillLight", "RimLight", "ShadowCatcher"}
    for obj in list(bpy.data.objects):
        if obj.name not in keep:
            bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def _shade_smooth(obj: bpy.types.Object) -> None:
    if obj.type == "MESH" and obj.data:
        for p in obj.data.polygons:
            p.use_smooth = True


def add_box(
    cx: float, cy: float, z0: float,
    wx: float, wy: float, hz: float,
    mat: bpy.types.Material,
    bevel: float = 0.022,
    segments: int = 3,
    rot_xyz: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a grounded cozy beveled box with EXACT full dimensions (wx, wy, hz) resting at z0."""
    mesh = bpy.data.meshes.new("BoxMesh")
    obj = bpy.data.objects.new("Box", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(wx, wy, hz), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0.0, 0.0, hz * 0.5), verts=bm.verts)
    if bevel > 0.0:
        max_b = min(wx, wy, hz) * 0.42
        b_w = min(bevel, max_b)
        if b_w > 0.002:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b_w, segments=segments, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector((cx, cy, z0))
    obj.rotation_euler = Euler(rot_xyz, "XYZ")
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def add_cyl(
    cx: float, cy: float, z0: float,
    r_bot: float, r_top: float, hz: float,
    mat: bpy.types.Material,
    verts: int = 20,
    bevel: float = 0.014,
    rot_xyz: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a grounded tapered cylinder resting at z0 with full height hz."""
    mesh = bpy.data.meshes.new("CylMesh")
    obj = bpy.data.objects.new("Cyl", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm, cap_ends=True, cap_tris=False, segments=verts,
        radius1=r_bot, radius2=r_top, depth=hz,
    )
    bmesh.ops.translate(bm, vec=(0.0, 0.0, hz * 0.5), verts=bm.verts)
    if bevel > 0.0 and r_bot > 0.005 and r_top > 0.005:
        b_w = min(bevel, min(r_bot, r_top, hz) * 0.35)
        if b_w > 0.002:
            cap_edges = [e for e in bm.edges if len(e.link_faces) == 2 and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-4]
            if cap_edges:
                bmesh.ops.bevel(bm, geom=cap_edges, offset=b_w, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector((cx, cy, z0))
    obj.rotation_euler = Euler(rot_xyz, "XYZ")
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = abs(p.normal.z) < 0.92
    return obj


def add_sphere(
    cx: float, cy: float, cz: float,
    rx: float, ry: float, rz: float,
    mat: bpy.types.Material,
    segs: int = 20, rings: int = 12,
    rot_xyz: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("SphMesh")
    obj = bpy.data.objects.new("Sph", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0)
    bmesh.ops.scale(bm, vec=(rx, ry, rz), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector((cx, cy, cz))
    obj.rotation_euler = Euler(rot_xyz, "XYZ")
    obj.data.materials.append(mat)
    _shade_smooth(obj)
    return obj


def add_torus(
    cx: float, cy: float, cz: float,
    major_r: float, minor_r: float,
    mat: bpy.types.Material,
    major_seg: int = 24, minor_seg: int = 10,
    rot_xyz: tuple[float, float, float] = (0.0, 0.0, 0.0),
    scale_xyz: tuple[float, float, float] = (1.0, 1.0, 1.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_torus_add(
        major_segments=major_seg, minor_segments=minor_seg,
        major_radius=major_r, minor_radius=minor_r,
        location=(cx, cy, cz), rotation=rot_xyz,
    )
    obj = bpy.context.active_object
    obj.scale = Vector(scale_xyz)
    obj.data.materials.append(mat)
    _shade_smooth(obj)
    return obj


def add_dome(
    cx: float, cy: float, z0: float,
    rx: float, ry: float, hz: float,
    mat: bpy.types.Material,
    segs: int = 20, rings: int = 10,
) -> bpy.types.Object:
    """Create a half-sphere dome resting flat at z0."""
    mesh = bpy.data.meshes.new("DomeMesh")
    obj = bpy.data.objects.new("Dome", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings * 2, radius=1.0)
    below = [v for v in bm.verts if v.co.z < -0.001]
    if below:
        bmesh.ops.delete(bm, geom=below, context="VERTS")
    open_edges = [e for e in bm.edges if len(e.link_faces) == 1]
    if open_edges:
        bmesh.ops.contextual_create(bm, geom=open_edges)
    bmesh.ops.scale(bm, vec=(rx, ry, hz), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector((cx, cy, z0))
    obj.data.materials.append(mat)
    _shade_smooth(obj)
    return obj


def add_bowl_shell(
    cx: float, cy: float, z0: float,
    r_bot: float, r_top: float, hz: float,
    wall: float,
    mat_outer: bpy.types.Material,
    mat_inner: bpy.types.Material | None = None,
    segs: int = 28,
) -> list[bpy.types.Object]:
    """Create a thick cozy ceramic bowl/cup shell (outer smooth lathe + lip rim)."""
    mesh = bpy.data.meshes.new("BowlMesh")
    obj = bpy.data.objects.new("Bowl", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    # Lathe profile with rounded belly and cozy thick lip
    profile = [
        (0.0, 0.0),
        (r_bot * 0.92, 0.0),
        (r_bot, hz * 0.08),
        (r_bot + (r_top - r_bot) * 0.55, hz * 0.35),
        (r_bot + (r_top - r_bot) * 0.92, hz * 0.72),
        (r_top, hz * 0.95),
        (r_top - wall * 0.45, hz),
        (max(0.02, r_top - wall), hz * 0.92),
        (max(0.02, r_bot * 0.85), hz * 0.22),
        (0.0, hz * 0.16),
    ]
    rings_v: list[list] = []
    for rad, z in profile:
        if rad <= 1e-4:
            v = bm.verts.new((0.0, 0.0, z))
            rings_v.append([v])
        else:
            row = []
            for i in range(segs):
                a = 2.0 * math.pi * i / segs
                row.append(bm.verts.new((math.cos(a) * rad, math.sin(a) * rad, z)))
            rings_v.append(row)

    for k in range(len(rings_v) - 1):
        r0, r1 = rings_v[k], rings_v[k + 1]
        if len(r0) == 1 and len(r1) > 1:
            for i in range(segs):
                bm.faces.new((r0[0], r1[i], r1[(i + 1) % segs]))
        elif len(r0) > 1 and len(r1) == 1:
            for i in range(segs):
                bm.faces.new((r0[i], r0[(i + 1) % segs], r1[0]))
        elif len(r0) > 1 and len(r1) > 1:
            for i in range(segs):
                ni = (i + 1) % segs
                bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = Vector((cx, cy, z0))
    obj.data.materials.append(mat_outer)
    _shade_smooth(obj)
    return [obj]


def create_asset_root(name: str = "AssetRoot") -> bpy.types.Object:
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    return root


def parent_to_root(objs: list[bpy.types.Object], root: bpy.types.Object) -> None:
    for o in objs:
        if o is not None and o != root:
            o.parent = root


def set_root_iso_rotation(root: bpy.types.Object, rot_idx: int) -> None:
    """Rotate asset root for game isometric Direction 0..3 (CW: 0=SE/+X, 1=SW/-Y, 2=NW/-X, 3=NE/+Y)."""
    root.rotation_euler = Euler((0.0, 0.0, -math.radians(90.0 * (rot_idx % 4))), "XYZ")
    bpy.context.view_layer.update()


def render_to_png(filepath: str) -> None:
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    bpy.context.scene.render.filepath = filepath
    bpy.ops.render.render(write_still=True)


def save_master_studio() -> None:
    os.makedirs(BLENDER_DIR, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    configure_studio_scene(samples=64, res_w=256, res_h=256, logical_w=160.0, logical_h=160.0, target_z=0.58)
    bpy.ops.wm.save_as_mainfile(filepath=MASTER_BLEND)
    print(f"[MASTER STUDIO LOCKED] -> {MASTER_BLEND}")


if __name__ == "__main__":
    save_master_studio()
