# Tạo vật thể thẳng qua dữ liệu (không qua bpy.ops) + dùng chung lưới: nhanh hơn nhiều khi có hàng nghìn món
import bmesh
_mc = {}
def _mesh(key, build):
    if key not in _mc:
        bm = bmesh.new(); build(bm); me = bpy.data.meshes.new(str(key)[:40]); bm.to_mesh(me); bm.free(); (me.shade_flat() if key[-1]=='flat' else me.shade_smooth()); me.materials.append(None); _mc[key] = me
    return _mc[key]
def _obj(me, m, loc, rot, sc=(1,1,1), bev=0):
    o = bpy.data.objects.new('f', me); C.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = sc
    o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if bev: b = o.modifiers.new('b','BEVEL'); b.width = bev; b.segments = 3; b.limit_method = 'ANGLE'
    return o
class _S:  # cho phép .scale = nhân thêm vào bán kính
    pass
def sph(r, loc, m, sc=(1,1,1), seg=20):
    return _obj(_mesh(('s',seg), lambda b: bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg//2, radius=1)), m, loc, (0,0,0), (r*sc[0],r*sc[1],r*sc[2]))
def cyl(r, h, loc, m, bev=.03, rot=(0,0,0), v=32):
    return _obj(_mesh(('y',round(r,2),round(h,3),v)+(() if bev else ('flat',)), lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=v, radius1=r, radius2=r, depth=h)), m, loc, rot, (1,1,1), bev)
def cone(r1, r2, h, loc, m, v=24, rot=(0,0,0)):
    return _obj(_mesh(('c',round(r1,2),round(r2,2),round(h,2),v), lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=v, radius1=r1, radius2=r2, depth=h)), m, loc, rot, (1,1,1), .05 if r1>.2 else 0)
def cube(size, loc, m, bev=.1, rot=(0,0,0), seg=3):
    def b_(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=size, verts=b.verts)
    return _obj(_mesh(('q',)+tuple(round(v,3) for v in size), b_), m, loc, rot, (1,1,1), bev)
