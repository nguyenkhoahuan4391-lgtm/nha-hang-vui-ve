"""Shared Blender 4.2.3 LTS Cycles Studio Core for Nha Hang Vui Ve v3.1.0.

Upgrades over v3.0.0:
- AgX + 'AgX - Medium High Contrast' color management (crystal-clear contrast, zero foggy haze)
- Blender Compositor Denoise wiring Image + Denoising Albedo + Denoising Normal (ACCURATE)
- Post-denoise Freestyle render pass (#2E1C14 warm ink) via AlphaOver so textures & ink stay razor-sharp
- Dedicated multi-scale procedural PBR shaders: WoodPlank, StoneMarble, BrushedMetal, ShowcaseGlass, HandPainted
- Exact 3D FoodSocket Empty + world_to_camera_view logical foodAnchor projection
"""
import math
import os
import bpy
import bmesh
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Vector

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
V3_DIR = os.path.join(ROOT_DIR, "assets", "v3")
BLENDER_DIR = os.path.join(V3_DIR, "blender")
RENDER_DIR = os.path.join(V3_DIR, "renders_v31")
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


def shift_hex_linear(hex_str: str, factor: float = 0.58, warm_bias: bool = True) -> tuple[float, float, float, float]:
    r, g, b, _ = hex_to_linear(hex_str, 1.0)
    if warm_bias:
        return (
            max(0.0, min(1.0, r * factor * 1.06)),
            max(0.0, min(1.0, g * factor * 0.94)),
            max(0.0, min(1.0, b * factor * 0.84)),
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


def setup_crisp_compositor(use_freestyle: bool) -> None:
    """Wire Image + Denoising Albedo + Denoising Normal into Compositor Denoise, then AlphaOver sharp Freestyle."""
    scene = bpy.context.scene
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")
    rl.location = (-400, 0)

    den = nt.nodes.new("CompositorNodeDenoise")
    den.location = (-80, 0)
    den.prefilter = "ACCURATE"
    den.use_hdr = True

    nt.links.new(rl.outputs["Image"], den.inputs["Image"])
    nt.links.new(rl.outputs["Denoising Albedo"], den.inputs["Albedo"])
    nt.links.new(rl.outputs["Denoising Normal"], den.inputs["Normal"])

    comp = nt.nodes.new("CompositorNodeComposite")
    comp.location = (420, 0)

    if use_freestyle and "Freestyle" in rl.outputs:
        ao = nt.nodes.new("CompositorNodeAlphaOver")
        ao.location = (180, 0)
        ao.premul = 0.0
        nt.links.new(den.outputs["Image"], ao.inputs[1])
        nt.links.new(rl.outputs["Freestyle"], ao.inputs[2])
        nt.links.new(ao.outputs["Image"], comp.inputs["Image"])
    else:
        nt.links.new(den.outputs["Image"], comp.inputs["Image"])


def configure_studio_scene(
    samples: int = 32,
    res_w: int = 512,
    res_h: int = 512,
    logical_w: float = 128.0,
    logical_h: float = 128.0,
    target_z: float = 0.55,
    line_thickness: float = 1.25,
    use_freestyle: bool = True,
    use_shadow_catcher: bool = True,
    threads: int = 0,
) -> tuple[float, float]:
    """Configure AgX High-Contrast Cycles CPU + Compositor Albedo/Normal Denoise + Post-Denoise LineArt.

    `line_thickness` is specified in logical pixels and auto-scaled by supersampling ratio!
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
    scene.cycles.adaptive_threshold = 0.045
    # Disable inline Cycles denoiser so Compositor runs Image+Albedo+Normal cleanly BEFORE Freestyle composite!
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 3
    scene.cycles.transparent_max_bounces = 5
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

    # AgX + Medium High Contrast: vibrant deep colors, crisp highlights, ZERO milky fog!
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        scene.view_settings.look = "AgX - Punchy"
    scene.view_settings.exposure = 0.14
    scene.view_settings.gamma = 1.0

    vl = scene.view_layers[0]
    vl.cycles.denoising_store_passes = True
    vl.use_pass_normal = True
    vl.use_pass_diffuse_color = True

    # Supersampled thin dark-warm ink Freestyle LineArt (#2E1C14) rendered as crisp post-denoise pass
    supersample_ratio = max(1.0, res_w / max(1.0, logical_w))
    scaled_thick = max(0.8, line_thickness * (supersample_ratio * 0.42))
    scene.render.use_freestyle = use_freestyle
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = scaled_thick
    vl.use_freestyle = use_freestyle
    if use_freestyle:
        fs = vl.freestyle_settings
        fs.as_render_pass = True
        fs.crease_angle = math.radians(122.0)
        fs.use_culling = True
        fs.use_smoothness = False
        while len(fs.linesets) > 0:
            fs.linesets.remove(fs.linesets[0])
        ls = fs.linesets.new("CrispInkLineArt")
        ls.select_silhouette = True
        ls.select_border = True
        ls.select_crease = True
        ls.select_contour = True
        ls.select_external_contour = True
        ls.select_edge_mark = True
        ls.select_material_boundary = False
        ls.select_suggestive_contour = False
        style = ls.linestyle
        style.color = hex_to_linear("#2E1C14")[:3]
        style.alpha = 0.84
        style.thickness = scaled_thick
        style.thickness_position = "CENTER"
        style.caps = "ROUND"
        style.chaining = "PLAIN"
        style.use_same_object = False
        style.use_chaining = True
        mod = style.thickness_modifiers.new("InkTaper", "NOISE")
        mod.amplitude = scaled_thick * 0.16
        mod.period = 54.0
        mod.blend = "MIX"
        mod.influence = 0.22

    setup_crisp_compositor(use_freestyle)
    setup_iso_camera(logical_w, logical_h, target_z)
    setup_studio_lighting()
    ensure_all_pbr_node_groups()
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
    """Crisp high-contrast daylight studio lighting: low ambient World (0.28) + sharp Key Sun + balanced Fill/Rim."""
    scene = bpy.context.scene
    if scene.world is None:
        scene.world = bpy.data.worlds.new("CrispStudioWorld")
    world = scene.world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = hex_to_linear("#EBF3FF")
    bg.inputs["Strength"].default_value = 0.28
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    for name in ("KeySun", "FillLight", "RimLight"):
        old = bpy.data.objects.get(name)
        if old:
            bpy.data.objects.remove(old, do_unlink=True)

    # Strong crisp directional daylight sun (tight angle 6.5 deg -> sculpted shadows, zero foggy blur!)
    sun_data = bpy.data.lights.new("KeySun", type="SUN")
    sun_data.energy = 4.35
    sun_data.color = (1.0, 0.96, 0.87)
    sun_data.angle = math.radians(6.5)
    sun_obj = bpy.data.objects.new("KeySun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(38.0), math.radians(20.0), math.radians(24.0)), "XYZ")
    scene.collection.objects.link(sun_obj)

    # Clean cool-sky shadow lift (kept modest so shadow faces retain rich depth!)
    fill_data = bpy.data.lights.new("FillLight", type="AREA")
    fill_data.energy = 62.0
    fill_data.color = (0.83, 0.92, 1.0)
    fill_data.size = 6.0
    fill_obj = bpy.data.objects.new("FillLight", fill_data)
    fill_obj.location = Vector((-6.2, -5.5, 5.4))
    fill_obj.rotation_euler = (Vector((0, 0, 0.5)) - fill_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(fill_obj)

    # Snappy warm specular rim catching bevel edges, ceramic bowls, sauces & glass vitrines
    rim_data = bpy.data.lights.new("RimLight", type="AREA")
    rim_data.energy = 78.0
    rim_data.color = (1.0, 0.93, 0.80)
    rim_data.size = 4.8
    rim_obj = bpy.data.objects.new("RimLight", rim_data)
    rim_obj.location = Vector((-4.2, 6.2, 6.6))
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


def _ensure_wood_pbr_group() -> bpy.types.NodeTree:
    ng = bpy.data.node_groups.get("NG_WoodPlankPBR")
    if ng is not None:
        return ng
    ng = bpy.data.node_groups.new("NG_WoodPlankPBR", "ShaderNodeTree")
    ng.interface.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    for s_name, s_type, default in [
        ("Base Color", "NodeSocketColor", (0.68, 0.42, 0.22, 1.0)),
        ("Grain Color", "NodeSocketColor", (0.32, 0.17, 0.08, 1.0)),
        ("Roughness", "NodeSocketFloat", 0.44),
        ("Coat Weight", "NodeSocketFloat", 0.28),
        ("Grain Scale", "NodeSocketFloat", 6.5),
        ("Bump Strength", "NodeSocketFloat", 0.20),
    ]:
        sock = ng.interface.new_socket(name=s_name, in_out="INPUT", socket_type=s_type)
        sock.default_value = default

    nodes, links = ng.nodes, ng.links
    n_in, n_out = nodes.new("NodeGroupInput"), nodes.new("NodeGroupOutput")

    tc = nodes.new("ShaderNodeTexCoord")
    mp = nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.6, 8.5, 2.2)
    links.new(tc.outputs["Object"], mp.inputs["Vector"])

    wave = nodes.new("ShaderNodeTexWave")
    wave.wave_type = "RINGS"
    wave.rings_direction = "X"
    wave.wave_profile = "SIN"
    wave.inputs["Distortion"].default_value = 4.2
    wave.inputs["Detail"].default_value = 6.0
    wave.inputs["Detail Scale"].default_value = 2.0
    wave.inputs["Detail Roughness"].default_value = 0.65
    links.new(mp.outputs["Vector"], wave.inputs["Vector"])
    links.new(n_in.outputs["Grain Scale"], wave.inputs["Scale"])

    fine = nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 28.0
    fine.inputs["Detail"].default_value = 6.0
    fine.inputs["Roughness"].default_value = 0.68
    links.new(mp.outputs["Vector"], fine.inputs["Vector"])

    # Combine wood rings + fine fibers into crisp grain factor
    comb = nodes.new("ShaderNodeMath")
    comb.operation = "MULTIPLY_ADD"
    comb.inputs[1].default_value = 0.72
    links.new(wave.outputs["Fac"], comb.inputs[0])
    fine_mul = nodes.new("ShaderNodeMath")
    fine_mul.operation = "MULTIPLY"
    fine_mul.inputs[1].default_value = 0.28
    links.new(fine.outputs["Fac"], fine_mul.inputs[0])
    links.new(fine_mul.outputs["Value"], comb.inputs[2])

    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.20
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.80
    ramp.color_ramp.elements[1].color = (0.72, 0.72, 0.72, 1.0)
    links.new(comb.outputs["Value"], ramp.inputs["Fac"])

    mix_col = nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    links.new(ramp.outputs["Color"], mix_col.inputs["Factor"])
    links.new(n_in.outputs["Base Color"], mix_col.inputs["A"])
    links.new(n_in.outputs["Grain Color"], mix_col.inputs["B"])

    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 4
    ao.inputs["Distance"].default_value = 0.34
    links.new(mix_col.outputs["Result"], ao.inputs["Color"])
    mix_ao = nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    links.new(ao.outputs["AO"], mix_ao.inputs["Factor"])
    links.new(n_in.outputs["Grain Color"], mix_ao.inputs["A"])
    links.new(mix_col.outputs["Result"], mix_ao.inputs["B"])

    rmap = nodes.new("ShaderNodeMapRange")
    rmap.inputs["To Min"].default_value = -0.10
    rmap.inputs["To Max"].default_value = 0.10
    links.new(comb.outputs["Value"], rmap.inputs["Value"])
    radd = nodes.new("ShaderNodeMath")
    radd.operation = "ADD"
    radd.use_clamp = True
    links.new(n_in.outputs["Roughness"], radd.inputs[0])
    links.new(rmap.outputs["Result"], radd.inputs[1])

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.016
    links.new(n_in.outputs["Bump Strength"], bump.inputs["Strength"])
    links.new(comb.outputs["Value"], bump.inputs["Height"])

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(mix_ao.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(radd.outputs["Value"], bsdf.inputs["Roughness"])
    links.new(n_in.outputs["Coat Weight"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.14
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(bsdf.outputs["BSDF"], n_out.inputs["Shader"])
    return ng


def _ensure_stone_marble_pbr_group() -> bpy.types.NodeTree:
    ng = bpy.data.node_groups.get("NG_StoneMarblePBR")
    if ng is not None:
        return ng
    ng = bpy.data.node_groups.new("NG_StoneMarblePBR", "ShaderNodeTree")
    ng.interface.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    for s_name, s_type, default in [
        ("Base Color", "NodeSocketColor", (0.86, 0.82, 0.76, 1.0)),
        ("Vein Color", "NodeSocketColor", (0.50, 0.44, 0.38, 1.0)),
        ("Roughness", "NodeSocketFloat", 0.34),
        ("Coat Weight", "NodeSocketFloat", 0.42),
        ("Vein Scale", "NodeSocketFloat", 4.8),
        ("Bump Strength", "NodeSocketFloat", 0.18),
    ]:
        sock = ng.interface.new_socket(name=s_name, in_out="INPUT", socket_type=s_type)
        sock.default_value = default

    nodes, links = ng.nodes, ng.links
    n_in, n_out = nodes.new("NodeGroupInput"), nodes.new("NodeGroupOutput")

    tc = nodes.new("ShaderNodeTexCoord")
    wave = nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "DIAGONAL"
    wave.inputs["Distortion"].default_value = 8.5
    wave.inputs["Detail"].default_value = 6.0
    wave.inputs["Detail Scale"].default_value = 2.2
    wave.inputs["Detail Roughness"].default_value = 0.65
    links.new(tc.outputs["Object"], wave.inputs["Vector"])
    links.new(n_in.outputs["Vein Scale"], wave.inputs["Scale"])

    grit = nodes.new("ShaderNodeTexVoronoi")
    grit.feature = "F1"
    grit.inputs["Scale"].default_value = 24.0
    links.new(tc.outputs["Object"], grit.inputs["Vector"])

    # Sharp mineral veins (high-contrast narrow valleys in wave)
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.08
    ramp.color_ramp.elements[0].color = (0.68, 0.68, 0.68, 1.0)
    e_mid = ramp.color_ramp.elements.new(0.26)
    e_mid.color = (0.14, 0.14, 0.14, 1.0)
    ramp.color_ramp.elements[2].position = 0.62
    ramp.color_ramp.elements[2].color = (0.0, 0.0, 0.0, 1.0)
    links.new(wave.outputs["Fac"], ramp.inputs["Fac"])

    mix_col = nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    links.new(ramp.outputs["Color"], mix_col.inputs["Factor"])
    links.new(n_in.outputs["Base Color"], mix_col.inputs["A"])
    links.new(n_in.outputs["Vein Color"], mix_col.inputs["B"])

    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 4
    ao.inputs["Distance"].default_value = 0.30
    links.new(mix_col.outputs["Result"], ao.inputs["Color"])
    mix_ao = nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    links.new(ao.outputs["AO"], mix_ao.inputs["Factor"])
    links.new(n_in.outputs["Vein Color"], mix_ao.inputs["A"])
    links.new(mix_col.outputs["Result"], mix_ao.inputs["B"])

    h_mix = nodes.new("ShaderNodeMath")
    h_mix.operation = "MULTIPLY_ADD"
    h_mix.inputs[1].default_value = 0.65
    links.new(wave.outputs["Fac"], h_mix.inputs[0])
    g_mul = nodes.new("ShaderNodeMath")
    g_mul.operation = "MULTIPLY"
    g_mul.inputs[1].default_value = 0.35
    links.new(grit.outputs["Distance"], g_mul.inputs[0])
    links.new(g_mul.outputs["Value"], h_mix.inputs[2])

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.015
    links.new(n_in.outputs["Bump Strength"], bump.inputs["Strength"])
    links.new(h_mix.outputs["Value"], bump.inputs["Height"])

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(mix_ao.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(n_in.outputs["Roughness"], bsdf.inputs["Roughness"])
    links.new(n_in.outputs["Coat Weight"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.10
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(bsdf.outputs["BSDF"], n_out.inputs["Shader"])
    return ng


def ensure_hand_painted_node_group() -> bpy.types.NodeTree:
    ng = bpy.data.node_groups.get("NG_HandPaintedBrush")
    if ng is not None:
        return ng

    ng = bpy.data.node_groups.new("NG_HandPaintedBrush", "ShaderNodeTree")
    ng.interface.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    for s_name, s_type, default in [
        ("Base Color", "NodeSocketColor", (0.85, 0.62, 0.42, 1.0)),
        ("Shadow Color", "NodeSocketColor", (0.46, 0.28, 0.16, 1.0)),
        ("Roughness", "NodeSocketFloat", 0.48),
        ("Metallic", "NodeSocketFloat", 0.0),
        ("Coat Weight", "NodeSocketFloat", 0.20),
        ("Subsurface", "NodeSocketFloat", 0.0),
        ("Brush Scale", "NodeSocketFloat", 9.0),
        ("Brush Bump", "NodeSocketFloat", 0.12),
        ("Emission Strength", "NodeSocketFloat", 0.0),
    ]:
        sock = ng.interface.new_socket(name=s_name, in_out="INPUT", socket_type=s_type)
        sock.default_value = default

    nodes, links = ng.nodes, ng.links
    n_in, n_out = nodes.new("NodeGroupInput"), nodes.new("NodeGroupOutput")

    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.2, 2.8, 1.4)
    links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    noise_brush = nodes.new("ShaderNodeTexNoise")
    noise_brush.inputs["Detail"].default_value = 6.0
    noise_brush.inputs["Roughness"].default_value = 0.66
    noise_brush.inputs["Distortion"].default_value = 0.38
    links.new(mapping.outputs["Vector"], noise_brush.inputs["Vector"])
    links.new(n_in.outputs["Brush Scale"], noise_brush.inputs["Scale"])

    noise_mottle = nodes.new("ShaderNodeTexNoise")
    noise_mottle.inputs["Scale"].default_value = 3.2
    noise_mottle.inputs["Detail"].default_value = 3.0
    links.new(tex_coord.outputs["Object"], noise_mottle.inputs["Vector"])

    mix_brush = nodes.new("ShaderNodeMix")
    mix_brush.data_type = "RGBA"
    ramp_brush = nodes.new("ShaderNodeValToRGB")
    ramp_brush.color_ramp.elements[0].position = 0.26
    ramp_brush.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_brush.color_ramp.elements[1].position = 0.74
    ramp_brush.color_ramp.elements[1].color = (0.38, 0.38, 0.38, 1.0)
    links.new(noise_brush.outputs["Fac"], ramp_brush.inputs["Fac"])
    links.new(ramp_brush.outputs["Color"], mix_brush.inputs["Factor"])
    links.new(n_in.outputs["Base Color"], mix_brush.inputs["A"])
    links.new(n_in.outputs["Shadow Color"], mix_brush.inputs["B"])

    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 4
    ao.inputs["Distance"].default_value = 0.36
    links.new(mix_brush.outputs["Result"], ao.inputs["Color"])

    ramp_ao = nodes.new("ShaderNodeValToRGB")
    ramp_ao.color_ramp.elements[0].position = 0.20
    ramp_ao.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_ao.color_ramp.elements[1].position = 0.88
    ramp_ao.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    links.new(ao.outputs["AO"], ramp_ao.inputs["Fac"])

    mix_ao = nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    links.new(ramp_ao.outputs["Color"], mix_ao.inputs["Factor"])
    links.new(n_in.outputs["Shadow Color"], mix_ao.inputs["A"])
    links.new(mix_brush.outputs["Result"], mix_ao.inputs["B"])

    rough_map = nodes.new("ShaderNodeMapRange")
    rough_map.inputs["To Min"].default_value = -0.09
    rough_map.inputs["To Max"].default_value = 0.09
    links.new(noise_mottle.outputs["Fac"], rough_map.inputs["Value"])

    rough_add = nodes.new("ShaderNodeMath")
    rough_add.operation = "ADD"
    rough_add.use_clamp = True
    links.new(n_in.outputs["Roughness"], rough_add.inputs[0])
    links.new(rough_map.outputs["Result"], rough_add.inputs[1])

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.014
    links.new(n_in.outputs["Brush Bump"], bump.inputs["Strength"])
    links.new(noise_brush.outputs["Fac"], bump.inputs["Height"])

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(mix_ao.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(rough_add.outputs["Value"], bsdf.inputs["Roughness"])
    links.new(n_in.outputs["Metallic"], bsdf.inputs["Metallic"])
    links.new(n_in.outputs["Coat Weight"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.10
    links.new(n_in.outputs["Subsurface"], bsdf.inputs["Subsurface Weight"])
    bsdf.inputs["Subsurface Scale"].default_value = 0.032
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(mix_ao.outputs["Result"], bsdf.inputs["Emission Color"])
    links.new(n_in.outputs["Emission Strength"], bsdf.inputs["Emission Strength"])

    links.new(bsdf.outputs["BSDF"], n_out.inputs["Shader"])
    return ng


def ensure_all_pbr_node_groups() -> None:
    _ensure_wood_pbr_group()
    _ensure_stone_marble_pbr_group()
    ensure_hand_painted_node_group()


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

    mat = bpy.data.materials.new(f"M_{kind}_{hex_color.lstrip('#')}_{len(_MAT_CACHE)}")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")

    # Bright airy crystal showcase glass (warm sky-tinted sheen, ZERO dark smoked void reflection!)
    if kind == "glass":
        mix_g = nt.nodes.new("ShaderNodeMixShader")
        transp = nt.nodes.new("ShaderNodeBsdfTransparent")
        transp.inputs["Color"].default_value = (0.95, 0.98, 1.0, 1.0)
        sheen = nt.nodes.new("ShaderNodeBsdfPrincipled")
        sheen.inputs["Base Color"].default_value = hex_to_linear(blend_hex(hex_color, "#E0F2FE", 0.55))
        sheen.inputs["Roughness"].default_value = 0.08
        sheen.inputs["Coat Weight"].default_value = 0.95
        sheen.inputs["Coat Roughness"].default_value = 0.04
        sheen.inputs["Emission Color"].default_value = hex_to_linear("#EBF8FF")
        sheen.inputs["Emission Strength"].default_value = 0.35
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.16
        fac_add = nt.nodes.new("ShaderNodeMath")
        fac_add.operation = "ADD"
        fac_add.use_clamp = True
        fac_add.inputs[1].default_value = max(0.14, min(0.32, (alpha - 0.25) * 0.45))
        nt.links.new(lw.outputs["Facing"], fac_add.inputs[0])
        nt.links.new(fac_add.outputs["Value"], mix_g.inputs["Fac"])
        nt.links.new(transp.outputs["BSDF"], mix_g.inputs[1])
        nt.links.new(sheen.outputs["BSDF"], mix_g.inputs[2])
        nt.links.new(mix_g.outputs["Shader"], out.inputs["Surface"])
        _MAT_CACHE[key] = mat
        return mat

    # Dedicated crisp wood grain PBR shader
    if kind == "wood" and alpha >= 0.99 and emission <= 0.0:
        grp = nt.nodes.new("ShaderNodeGroup")
        grp.node_tree = _ensure_wood_pbr_group()
        grp.inputs["Base Color"].default_value = hex_to_linear(hex_color)
        grp.inputs["Grain Color"].default_value = shift_hex_linear(hex_color, 0.50, warm_bias=True)
        grp.inputs["Roughness"].default_value = 0.42
        grp.inputs["Coat Weight"].default_value = 0.28
        grp.inputs["Grain Scale"].default_value = 6.8
        grp.inputs["Bump Strength"].default_value = 0.20
        nt.links.new(grp.outputs["Shader"], out.inputs["Surface"])
        _MAT_CACHE[key] = mat
        return mat

    # Dedicated crisp stone / marble veined PBR shader
    if kind in ("stone", "marble") and alpha >= 0.99 and emission <= 0.0:
        grp = nt.nodes.new("ShaderNodeGroup")
        grp.node_tree = _ensure_stone_marble_pbr_group()
        grp.inputs["Base Color"].default_value = hex_to_linear(hex_color)
        grp.inputs["Vein Color"].default_value = shift_hex_linear(hex_color, 0.54, warm_bias=(kind == "stone"))
        grp.inputs["Roughness"].default_value = 0.22 if kind == "marble" else 0.54
        grp.inputs["Coat Weight"].default_value = 0.62 if kind == "marble" else 0.16
        grp.inputs["Vein Scale"].default_value = 5.2 if kind == "marble" else 7.4
        grp.inputs["Bump Strength"].default_value = 0.14 if kind == "marble" else 0.22
        nt.links.new(grp.outputs["Shader"], out.inputs["Surface"])
        _MAT_CACHE[key] = mat
        return mat

    presets = {
        "wood":     (0.44, 0.00, 0.26, 0.00, 9.5, 0.16, 0.54),
        "ceramic":  (0.18, 0.00, 0.78, 0.05, 6.0, 0.04, 0.66),
        "fabric":   (0.74, 0.00, 0.04, 0.08, 16.0, 0.15, 0.56),
        "metal":    (0.20, 0.88, 0.48, 0.00, 12.0, 0.06, 0.50),
        "gold":     (0.16, 0.92, 0.55, 0.00, 9.0, 0.04, 0.54),
        "platinum": (0.12, 0.84, 0.88, 0.04, 7.0, 0.03, 0.68),
        "stone":    (0.56, 0.00, 0.14, 0.00, 10.5, 0.20, 0.56),
        "food":     (0.24, 0.00, 0.68, 0.22, 9.5, 0.11, 0.58),
        "broth":    (0.05, 0.00, 0.96, 0.30, 5.0, 0.02, 0.64),
        "skin":     (0.52, 0.00, 0.08, 0.14, 5.5, 0.02, 0.74),
        "hair":     (0.44, 0.00, 0.18, 0.00, 14.0, 0.07, 0.56),
        "eye":      (0.03, 0.00, 0.98, 0.00, 4.0, 0.01, 0.40),
        "foliage":  (0.54, 0.00, 0.12, 0.16, 13.0, 0.14, 0.54),
        "flame":    (0.18, 0.00, 0.00, 0.00, 5.0, 0.02, 0.78),
    }
    rough, metal, coat, subsurf, b_scale, b_bump, s_fac = presets.get(kind, presets["wood"])
    if kind == "flame" and emission == 0.0:
        emission = 1.85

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
    bevel: float = 0.020,
    segments: int = 3,
    rot_xyz: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    """Create a grounded beveled box with EXACT full dimensions (wx, wy, hz) resting at z0."""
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
    bevel: float = 0.012,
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
    """Create a thick ceramic bowl/cup shell (outer smooth lathe + lip rim)."""
    mesh = bpy.data.meshes.new("BowlMesh")
    obj = bpy.data.objects.new("Bowl", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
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


def add_food_socket(x: float, y: float, z: float, name: str = "FoodSocket") -> bpy.types.Object:
    """Attach an exact 3D FoodSocket Empty at the counter/table/stove surface where dishes sit."""
    sock = bpy.data.objects.new(name, None)
    sock.empty_display_type = "PLAIN_AXES"
    sock.empty_display_size = 0.15
    sock.location = Vector((x, y, z))
    bpy.context.scene.collection.objects.link(sock)
    return sock


def find_food_socket(root: bpy.types.Object) -> bpy.types.Object | None:
    if root is None:
        return None
    for child in root.children:
        if child.name.startswith("FoodSocket"):
            return child
    return None


def project_socket_anchor_offset(
    socket_obj: bpy.types.Object,
    logical_w: float,
    logical_h: float,
    pivot_x: float,
    pivot_y: float,
) -> list[float]:
    """Project a 3D FoodSocket Empty via world_to_camera_view into logical [dx, dy] offset from (footCx, footCy)."""
    bpy.context.view_layer.update()
    scene = bpy.context.scene
    cam = scene.camera
    co_ndc = world_to_camera_view(scene, cam, socket_obj.matrix_world.translation)
    sx = co_ndc.x * logical_w
    sy = (1.0 - co_ndc.y) * logical_h
    return [round(sx - pivot_x, 2), round(sy - pivot_y, 2)]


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
    configure_studio_scene(samples=36, res_w=512, res_h=512, logical_w=128.0, logical_h=128.0, target_z=0.55)
    bpy.ops.wm.save_as_mainfile(filepath=MASTER_BLEND)
    print(f"[MASTER STUDIO v3.1.0 LOCKED] -> {MASTER_BLEND}")


if __name__ == "__main__":
    save_master_studio()
