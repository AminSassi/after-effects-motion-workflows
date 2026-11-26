# Merge several Mixamo FBX files of ONE character into a single GLB with named animation clips.
# blender -b --factory-startup -P fbx_merge.py -- <out.glb> <clip>=<file.fbx> [<clip>=<file.fbx> ...]
# The first FBX provides the mesh + armature; the others only donate their action.
import bpy, sys

args = sys.argv[sys.argv.index("--") + 1:]
out = args[0]
pairs = [a.split("=", 1) for a in args[1:]]
bpy.ops.wm.read_factory_settings(use_empty=True)

main_arm = None
for i, (clip, path) in enumerate(pairs):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path, automatic_bone_orientation=False)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == "ARMATURE")
    act = arm.animation_data.action if arm.animation_data else None
    if act:
        act.name = clip
        act.use_fake_user = True
    if i == 0:
        main_arm = arm
        main_arm.name = "rig"
    else:
        for o in new:
            bpy.data.objects.remove(o, do_unlink=True)

# put every action on its own NLA track so the glTF exporter writes them all
ad = main_arm.animation_data or main_arm.animation_data_create()
ad.action = None
for clip, _ in pairs:
    act = bpy.data.actions.get(clip)
    if not act:
        continue
    tr = ad.nla_tracks.new(); tr.name = clip
    st = tr.strips.new(clip, int(act.frame_range[0]), act)
    st.name = clip
# drop heavy textures: the scene overrides materials with glossy black anyway
for img in list(bpy.data.images):
    bpy.data.images.remove(img)

bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_animations=True, export_nla_strips=True,
                          export_animation_mode="NLA_TRACKS", export_materials="NONE", export_yup=True)
print("wrote", out, [a.name for a in bpy.data.actions])
