"""Master Studio Builder & Shared Cycles Hand-Painted Engine (v3.0.0).

Locks exact 2:1 isometric camera matching HTML5 Canvas 88x44px grid,
Style C Cozy Toy Diorama + Hand-Painted Brush Shader + Warm Thin Freestyle LineArt (#3D281E).
"""
import math
import os
import time
import bpy
from mathutils import Euler, Vector

ROOT_DIR = r"D:\Projects\NhaHangVuiVe"
BLENDER_DIR = os.path.join(ROOT_DIR, "assets", "v3", "blender")
AUDIT_DIR = os.path.join(ROOT_DIR, "assets", "v3", "audit")
MASTER_BLEND = os.path.join(BLENDER_DIR, "master_studio.blend")

SQRT2 = math.sqrt(2.0)
SQRT3 = math.sqrt(3.0)
TILE_W = 88.0
TILE_H = 44.0
PX_PER_UNIT_X = TILE_W / SQRT2          # 62.22539674 logical px per Blender X-cam unit
PX_PER_UNIT_Z = (SQRT3 / 2.0) * PX_PER_UNIT_X  # 53.88877434 logical px per Blender +Z unit


def hex_to_linear(hex_str: str, gain: float = 1.0) -> tuple[float, float, float, float]:
    s = hex_str.strip().lstrip("#")
    if len(s) == 3:
        s = "".join(c * 2 for c in s)
    if len(s) != 6:
        return (0.8, 0.65, 0.5, 1.0)
    r = int(s[0:2], 16) / 255.0
    g = int(s[2:4], 16) / 255.0
    b = int(s[4:6], 16) / 255.0

    def to_lin(c: float) -> float:
        c = max(0.0, min(1.0, c * gain))
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (to_lin(r), to_lin(g), to_lin(b), 1.0)


def shift_hex_linear(hex_str: str, factor: float = 0.72, warm_bias: bool = True) -> tuple[float, float, float, float]:
    r, g, b, _ = hex_to_linear(hex_str, 1.0)
    if warm_bias:
        return (
            max(0.0, min(1.0, r * factor * 1.06)),
            max(0.0, min(1.0, g * factor * 0.96)),
            max(0.0, min(1.0, b * factor * 0.88)),
            1.0,
        )
    return (max(0.0, min(1.0, r * factor)), max(0.0, min(1.0, g * factor)), max(0.0, min(1.0, b * factor)), 1.0)


def configure_cycles_scene(samples: int = 64, width: int = 256, height: int = 256, line_thickness: float = 1.65) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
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
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.compression = 15

    # Vibrant cozy warm look (Standard keeps exact hand-painted gouache palette brightness)
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.05
    scene.view_settings.gamma = 1.0

    # Warm thin hand-painted Freestyle LineArt (#3D281E)
    scene.render.use_freestyle = True
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = line_thickness
    view_layer = scene.view_layers[0]
    view_layer.use_freestyle = True
    fs = view_layer.freestyle_settings
    fs.crease_angle = math.radians(122.0)
    fs.use_culling = True
    fs.use_smoothness = True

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
    style.alpha = 0.92
    style.thickness = line_thickness
    style.thickness_position = "CENTER"
    style.caps = "ROUND"
    style.chaining = "PLAIN"
    style.use_same_object = False
    style.use_chaining = True
    # Subtle painterly thickness variation along stroke
    mod = style.thickness_modifiers.new("BrushTaper", "NOISE")
    mod.amplitude = line_thickness * 0.22
    mod.period = 48.0
    mod.blend = "MIX"
    mod.influence = 0.35


def setup_iso_camera(logical_w: float = 196.0, logical_h: float = 196.0, target_z: float = 0.62) -> bpy.types.Object:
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
    # Camera looks along (-0.6124, +0.6124, -0.5) from (+X, -Y, +Z):
    # Blender +X -> Game +gx (SE), Blender -Y -> Game +gy (SW), Blender +Z -> Up
    cam_obj.location = Vector((0.6123724 * dist, -0.6123724 * dist, target_z + 0.5 * dist))
    cam_obj.rotation_euler = Euler((math.radians(60.0), 0.0, math.radians(45.0)), "XYZ")
    bpy.context.scene.camera = cam_obj
    return cam_obj


def compute_logical_pivot(logical_w: float, logical_h: float, target_z: float) -> tuple[float, float]:
    return (logical_w * 0.5, logical_h * 0.5 + target_z * PX_PER_UNIT_Z)


def setup_studio_lighting() -> None:
    scene = bpy.context.scene
    # Warm sunlit cream world with soft bounce
    if scene.world is None:
        scene.world = bpy.data.worlds.new("WarmCozyWorld")
    world = scene.world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = hex_to_linear("#FFF6E5")
    bg.inputs["Strength"].default_value = 0.58
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Remove old studio lights
    for name in ("KeySun", "FillLight", "RimLight"):
        old = bpy.data.objects.get(name)
        if old:
            bpy.data.objects.remove(old, do_unlink=True)

    # 1. Main Warm Daylight Sun (upper-left-front for rich 3D volume on iso faces)
    sun_data = bpy.data.lights.new("KeySun", type="SUN")
    sun_data.energy = 3.1
    sun_data.color = (1.0, 0.94, 0.84)
    sun_data.angle = math.radians(16.0)
    sun_obj = bpy.data.objects.new("KeySun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(42.0), math.radians(16.0), math.radians(22.0)), "XYZ")
    scene.collection.objects.link(sun_obj)

    # 2. Cool-Sky Soft Fill Area (keeps shadows airy & painted, never muddy dark)
    fill_data = bpy.data.lights.new("FillLight", type="AREA")
    fill_data.energy = 110.0
    fill_data.color = (0.86, 0.93, 1.0)
    fill_data.size = 7.0
    fill_obj = bpy.data.objects.new("FillLight", fill_data)
    fill_obj.location = Vector((-6.0, -5.5, 5.5))
    fill_obj.rotation_euler = (Vector((0, 0, 0.5)) - fill_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(fill_obj)

    # 3. Warm Rim / Peach Bounce Area (highlights top edges & food gloss)
    rim_data = bpy.data.lights.new("RimLight", type="AREA")
    rim_data.energy = 85.0
    rim_data.color = (1.0, 0.90, 0.74)
    rim_data.size = 6.0
    rim_obj = bpy.data.objects.new("RimLight", rim_data)
    rim_obj.location = Vector((-4.5, 6.5, 6.2))
    rim_obj.rotation_euler = (Vector((0, 0, 0.5)) - rim_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(rim_obj)


def ensure_hand_painted_node_group() -> bpy.types.NodeTree:
    ng = bpy.data.node_groups.get("NG_HandPaintedBrush")
    if ng is not None:
        return ng

    ng = bpy.data.node_groups.new("NG_HandPaintedBrush", "ShaderNodeTree")
    ng.interface.new_socket(name="Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    s_base = ng.interface.new_socket(name="Base Color", in_out="INPUT", socket_type="NodeSocketColor")
    s_base.default_value = (0.85, 0.62, 0.42, 1.0)
    s_shad = ng.interface.new_socket(name="Shadow Color", in_out="INPUT", socket_type="NodeSocketColor")
    s_shad.default_value = (0.52, 0.34, 0.22, 1.0)
    s_rough = ng.interface.new_socket(name="Roughness", in_out="INPUT", socket_type="NodeSocketFloat")
    s_rough.default_value = 0.58
    s_metal = ng.interface.new_socket(name="Metallic", in_out="INPUT", socket_type="NodeSocketFloat")
    s_metal.default_value = 0.0
    s_coat = ng.interface.new_socket(name="Coat Weight", in_out="INPUT", socket_type="NodeSocketFloat")
    s_coat.default_value = 0.12
    s_subsurf = ng.interface.new_socket(name="Subsurface", in_out="INPUT", socket_type="NodeSocketFloat")
    s_subsurf.default_value = 0.0
    s_scale = ng.interface.new_socket(name="Brush Scale", in_out="INPUT", socket_type="NodeSocketFloat")
    s_scale.default_value = 7.5
    s_bump = ng.interface.new_socket(name="Brush Bump", in_out="INPUT", socket_type="NodeSocketFloat")
    s_bump.default_value = 0.06
    s_emiss = ng.interface.new_socket(name="Emission Strength", in_out="INPUT", socket_type="NodeSocketFloat")
    s_emiss.default_value = 0.0

    nodes = ng.nodes
    links = ng.links
    n_in = nodes.new("NodeGroupInput")
    n_out = nodes.new("NodeGroupOutput")

    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.0, 2.2, 1.2)
    links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    # Painterly gouache brush noise
    noise_brush = nodes.new("ShaderNodeTexNoise")
    noise_brush.inputs["Detail"].default_value = 5.0
    noise_brush.inputs["Roughness"].default_value = 0.62
    noise_brush.inputs["Distortion"].default_value = 0.45
    links.new(mapping.outputs["Vector"], noise_brush.inputs["Vector"])
    links.new(n_in.outputs["Brush Scale"], noise_brush.inputs["Scale"])

    # Soft watercolor mottling
    noise_mottle = nodes.new("ShaderNodeTexNoise")
    noise_mottle.inputs["Scale"].default_value = 2.6
    noise_mottle.inputs["Detail"].default_value = 2.0
    links.new(tex_coord.outputs["Object"], noise_mottle.inputs["Vector"])

    # Mix Base & Shadow with brush strokes
    mix_brush = nodes.new("ShaderNodeMix")
    mix_brush.data_type = "RGBA"
    mix_brush.blend_type = "MIX"
    ramp_brush = nodes.new("ShaderNodeValToRGB")
    ramp_brush.color_ramp.elements[0].position = 0.30
    ramp_brush.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_brush.color_ramp.elements[1].position = 0.72
    ramp_brush.color_ramp.elements[1].color = (0.34, 0.34, 0.34, 1.0)
    links.new(noise_brush.outputs["Fac"], ramp_brush.inputs["Fac"])
    links.new(ramp_brush.outputs["Color"], mix_brush.inputs["Factor"])
    links.new(n_in.outputs["Base Color"], mix_brush.inputs["A"])
    links.new(n_in.outputs["Shadow Color"], mix_brush.inputs["B"])

    # Warm Ambient Occlusion in crevices
    ao = nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 8
    ao.inputs["Distance"].default_value = 0.32
    links.new(mix_brush.outputs["Result"], ao.inputs["Color"])

    ramp_ao = nodes.new("ShaderNodeValToRGB")
    ramp_ao.color_ramp.elements[0].position = 0.22
    ramp_ao.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp_ao.color_ramp.elements[1].position = 0.85
    ramp_ao.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    links.new(ao.outputs["AO"], ramp_ao.inputs["Fac"])

    mix_ao = nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    links.new(ramp_ao.outputs["Color"], mix_ao.inputs["Factor"])
    links.new(n_in.outputs["Shadow Color"], mix_ao.inputs["A"])
    links.new(mix_brush.outputs["Result"], mix_ao.inputs["B"])

    # Subtle warm sunlit highlight on grazing edges (Layer Weight)
    lw = nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.18
    mix_rim = nodes.new("ShaderNodeMix")
    mix_rim.data_type = "RGBA"
    mix_rim.blend_type = "SCREEN"
    mix_rim.inputs["B"].default_value = hex_to_linear("#FFF6DF")
    math_rim = nodes.new("ShaderNodeMath")
    math_rim.operation = "MULTIPLY"
    math_rim.inputs[1].default_value = 0.16
    links.new(lw.outputs["Facing"], math_rim.inputs[0])
    links.new(math_rim.outputs["Value"], mix_rim.inputs["Factor"])
    links.new(mix_ao.outputs["Result"], mix_rim.inputs["A"])

    # Roughness variation from brush strokes
    rough_map = nodes.new("ShaderNodeMapRange")
    rough_map.inputs["From Min"].default_value = 0.0
    rough_map.inputs["From Max"].default_value = 1.0
    rough_map.inputs["To Min"].default_value = -0.08
    rough_map.inputs["To Max"].default_value = 0.08
    links.new(noise_mottle.outputs["Fac"], rough_map.inputs["Value"])

    rough_add = nodes.new("ShaderNodeMath")
    rough_add.operation = "ADD"
    rough_add.use_clamp = True
    links.new(n_in.outputs["Roughness"], rough_add.inputs[0])
    links.new(rough_map.outputs["Result"], rough_add.inputs[1])

    # Gentle hand-painted surface bump
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = 0.012
    links.new(n_in.outputs["Brush Bump"], bump.inputs["Strength"])
    links.new(noise_brush.outputs["Fac"], bump.inputs["Height"])

    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(mix_rim.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(rough_add.outputs["Value"], bsdf.inputs["Roughness"])
    links.new(n_in.outputs["Metallic"], bsdf.inputs["Metallic"])
    links.new(n_in.outputs["Coat Weight"], bsdf.inputs["Coat Weight"])
    bsdf.inputs["Coat Roughness"].default_value = 0.18
    links.new(n_in.outputs["Subsurface"], bsdf.inputs["Subsurface Weight"])
    bsdf.inputs["Subsurface Scale"].default_value = 0.04
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(mix_rim.outputs["Result"], bsdf.inputs["Emission Color"])
    links.new(n_in.outputs["Emission Strength"], bsdf.inputs["Emission Strength"])

    links.new(bsdf.outputs["BSDF"], n_out.inputs["Shader"])
    return ng


def make_painted_material(
    name: str,
    hex_color: str,
    roughness: float = 0.56,
    metallic: float = 0.0,
    coat: float = 0.14,
    subsurf: float = 0.0,
    brush_scale: float = 7.5,
    brush_bump: float = 0.055,
    shadow_factor: float = 0.64,
    emission: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    grp = nt.nodes.new("ShaderNodeGroup")
    grp.node_tree = ensure_hand_painted_node_group()
    grp.inputs["Base Color"].default_value = hex_to_linear(hex_color)
    grp.inputs["Shadow Color"].default_value = shift_hex_linear(hex_color, shadow_factor, warm_bias=True)
    grp.inputs["Roughness"].default_value = roughness
    grp.inputs["Metallic"].default_value = metallic
    grp.inputs["Coat Weight"].default_value = coat
    grp.inputs["Subsurface"].default_value = subsurf
    grp.inputs["Brush Scale"].default_value = brush_scale
    grp.inputs["Brush Bump"].default_value = brush_bump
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
    return mat


def add_shadow_catcher_plane(size: float = 12.0) -> bpy.types.Object:
    old = bpy.data.objects.get("ShadowCatcher")
    if old:
        bpy.data.objects.remove(old, do_unlink=True)
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0.0, 0.0, -0.002))
    plane = bpy.context.active_object
    plane.name = "ShadowCatcher"
    plane.is_shadow_catcher = True
    # Exclude shadow catcher from Freestyle outline
    plane.visible_diffuse = True
    plane.visible_glossy = False
    return plane


def clear_asset_objects() -> None:
    keep = {"IsoCamera", "KeySun", "FillLight", "RimLight", "ShadowCatcher"}
    for obj in list(bpy.data.objects):
        if obj.name not in keep:
            bpy.data.objects.remove(obj, do_unlink=True)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def apply_cozy_bevel(obj: bpy.types.Object, width: float = 0.032, segments: int = 3, smooth: bool = True) -> None:
    mod = obj.modifiers.new("CozyBevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32.0)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True


def build_master_studio_and_test() -> None:
    os.makedirs(BLENDER_DIR, exist_ok=True)
    os.makedirs(AUDIT_DIR, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    configure_cycles_scene(samples=64, width=256, height=256, line_thickness=1.65)
    setup_iso_camera(logical_w=196.0, logical_h=196.0, target_z=0.58)
    setup_studio_lighting()
    ensure_hand_painted_node_group()
    add_shadow_catcher_plane(12.0)

    bpy.ops.wm.save_as_mainfile(filepath=MASTER_BLEND)
    print(f"SAVED MASTER STUDIO: {MASTER_BLEND}")

    # Calibration test prop: cozy armchair facing +X (SE) with seat cushion & warm gold studs
    mat_wood = make_painted_material("Cal_Wood", "#B86B35", roughness=0.52, coat=0.22, brush_scale=9.0)
    mat_velvet = make_painted_material("Cal_Velvet", "#DC2626", roughness=0.72, coat=0.05, subsurf=0.12)
    mat_gold = make_painted_material("Cal_Gold", "#F59E0B", roughness=0.28, metallic=0.72, coat=0.35)

    # 4 tapered rounded legs
    for lx in (-0.28, 0.28):
        for ly in (-0.28, 0.28):
            bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.045, depth=0.34, location=(lx, ly, 0.17))
            leg = bpy.context.active_object
            leg.data.materials.append(mat_wood)
            for p in leg.data.polygons:
                p.use_smooth = True

    # Soft beveled seat base + plump cushion
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.34))
    seat = bpy.context.active_object
    seat.scale = (0.34, 0.34, 0.055)
    bpy.ops.object.transform_apply(scale=True)
    apply_cozy_bevel(seat, 0.025, 3)
    seat.data.materials.append(mat_wood)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.02, 0.0, 0.42))
    cush = bpy.context.active_object
    cush.scale = (0.31, 0.31, 0.065)
    bpy.ops.object.transform_apply(scale=True)
    apply_cozy_bevel(cush, 0.045, 3)
    cush.data.materials.append(mat_velvet)

    # Backrest at -X (so chair faces +X = Game rot 0 SE!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.29, 0.0, 0.72))
    back = bpy.context.active_object
    back.scale = (0.065, 0.33, 0.31)
    bpy.ops.object.transform_apply(scale=True)
    apply_cozy_bevel(back, 0.038, 3)
    back.data.materials.append(mat_velvet)

    # Carved gold crown emblem on top of backrest
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.075, location=(-0.29, 0.0, 1.05))
    crown = bpy.context.active_object
    crown.scale = (0.55, 1.15, 0.85)
    bpy.ops.object.transform_apply(scale=True)
    crown.data.materials.append(mat_gold)
    for p in crown.data.polygons:
        p.use_smooth = True

    # Rounded armrests
    for ly in (-0.31, 0.31):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-0.02, ly, 0.56))
        arm = bpy.context.active_object
        arm.scale = (0.28, 0.05, 0.055)
        bpy.ops.object.transform_apply(scale=True)
        apply_cozy_bevel(arm, 0.03, 3)
        arm.data.materials.append(mat_wood)

    test_out = os.path.join(AUDIT_DIR, "calibration_armchair_cycles.png")
    bpy.context.scene.render.filepath = test_out
    t0 = time.perf_counter()
    bpy.ops.render.render(write_still=True)
    dt = time.perf_counter() - t0
    print(f"CALIBRATION RENDER DONE in {dt:.2f}s -> {test_out}")


if __name__ == "__main__":
    build_master_studio_and_test()
