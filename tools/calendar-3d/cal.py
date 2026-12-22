# 일력 3D 모델과 렌더링. 사용: python cal.py <출력 폴더> <배율 0~1> <샘플 수> <레이어...>
import bpy,sys,re,math,json,random
from mathutils import Matrix,Vector
out,scale,spp,layers=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4:]
import os
LET=sys.argv[0].rsplit('/',1)[0]+'/letters.json'
L=json.load(open(LET))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
D=.84  # 종이 묶음 두께. 길이 1 = 그림 좌표 100
root=bpy.data.objects.new('root',None); col.objects.link(root)
X=lambda x:(x-140)/100
Z=lambda y:(184-y)/100
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]
    return [c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4 for c in v]+[1]
def mat(n,h,rough=.5,metal=0,coat=0,sss=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF'] if 'Principled BSDF' in m.node_tree.nodes else [x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.25
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.12,.1,.09)
    return m
def tex(m,top,bottom,z0,z1,mottle=.06,speck=0,speckc='#000000',grain=.2,gscale=70):
    # 질감: 위아래로 은은하게 변하는 색 + 얼룩 + 작은 점 + 표면의 고운 알갱이
    t=m.node_tree; N=t.nodes; k=t.links.new; b=[x for x in N if x.type=='BSDF_PRINCIPLED'][0]
    co=N.new('ShaderNodeTexCoord').outputs['Object']; sep=N.new('ShaderNodeSeparateXYZ'); k(co,sep.inputs[0])
    mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; k(sep.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=z0; mr.inputs[2].default_value=z1
    def mix(kind,fac,a,c):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=kind
        for n,v in((0,fac),(6,a),(7,c)):
            if hasattr(v,'is_output'): k(v,x.inputs[n])
            else: x.inputs[n].default_value=v
        return x.outputs[2]
    def noise(sc,det,lo,hi,seed=0):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.noise_dimensions='4D'; n.inputs['W'].default_value=seed; k(co,n.inputs['Vector'])
        r=N.new('ShaderNodeMapRange'); k(n.outputs[0],r.inputs[0]); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; return r.outputs[0],n.outputs[0]
    c=mix('MIX',mr.outputs[0],lin(bottom),lin(top))
    g=1-mottle*2; c=mix('MULTIPLY',noise(3.2,5,.35,.65,3)[0],c,(g,g,g,1))
    if speck:
        a=noise(17,2,.665,.70,7)[0]; q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; k(a,q.inputs[0]); q.inputs[1].default_value=speck
        c=mix('MIX',q.outputs[0],c,lin(speckc))
    k(c,b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=grain; bp.inputs['Distance'].default_value=.02; k(noise(gscale,3,0,1,1)[1],bp.inputs['Height']); k(bp.outputs[0],b.inputs['Normal'])
    return m
PAPER=tex(mat('paper','#FFFFFF',.75,sss=.3),'#FFFFFF','#FFFDF8',-1.9,.6,.008,.05,'#D9C9AE',.22,55)
EDGE=tex(mat('edge','#FFFDF8',.75,sss=.3),'#FFFFFF','#FFF6E4',-1.9,1.2,.015,.05,'#D9C9AE',.25,55)
RED=tex(mat('red','#F01414',.5,coat=.15),'#F01A1A','#FF4238',1.1,1.95,.03,.22,'#A80E14',.2)
DAY=tex(mat('day','#F01414',.48,coat=.15),'#F01A1A','#FF5548',-.75,1.1,.03,.22,'#A80E14',.2)
INK=tex(mat('ink','#0A0A09',.7),'#11110F','#1C1B19',-1.6,-1,.05,0,grain=.2); STUB=tex(mat('stub','#FFFDF8',.8),'#FFFDF8','#FFFFFF',1.1,1.5,.02,.05,'#D9C9AE',.4,40)
METAL=mat('metal','#CFCDC9',.46,.85); HOLE=mat('hole','#5E1010',.7)
def add(o,m,parent=root):
    if o.name not in col.objects: col.objects.link(o)
    o.data.materials.clear(); o.data.materials.append(m); o.parent=parent; return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
def bevel(o,w,seg=5):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6
    n=o.modifiers.new('n','WEIGHTED_NORMAL'); n.keep_sharp=False
def outline(x0,y0,x1,y1,r,k=8):
    P=[]
    for cx,cy,a in((x1-r,y0+r,-90),(x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180)):
        for i in range(k+1):
            t=math.radians(a+90*i/k); P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
def curl(y):  # 아래쪽이 살짝 들리는 정도
    return .15*max(0,(y-190)/190)**2.4
def slab(name,P,front,back,m,bev,bend=0):
    # P: 그림 좌표 윤곽, front/back: 앞뒤 위치
    vs=[(X(x),front,Z(y)) for x,y in P]+[(X(x),back,Z(y)) for x,y in P]; n=len(P)
    fs=[list(range(n))[::-1],list(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update()
    import bmesh
    b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces)
    if bend:
        for z in [Z(190+10*i) for i in range(20)]:
            g=b.verts[:]+b.edges[:]+b.faces[:]; bmesh.ops.bisect_plane(b,geom=g,plane_co=(0,0,z),plane_no=(0,0,1))
        for v in b.verts: v.co.y-=bend*curl(184-v.co.z*100)
    b.to_mesh(me); b.free()
    o=bpy.data.objects.new(name,me); add(o,m)
    if bev: bevel(o,bev,4)
    smooth(o); return o
random.seed(4)
# 종이 묶음: 도톰한 종이 여러 장
N=7; T=D/N; block=[]
for i in range(N):
    j=lambda a:random.uniform(-a,a)
    block.append(slab(f'b{i}',outline(-20+j(1.4),20,300+j(1.6),382+j(1.8),18),.03+i*T,.03+i*T+T*.84,EDGE,.034))
def glyph(name,y,s,m,h,b):
    g=L[name]; cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    ox,oy=140-g['w']*s/2,y-g['h']*s/2; q=lambda a:(X(ox+a[0]*s),-(oy+a[1]*s-184)/100,0)
    for sub in re.findall(r'M[^M]*',g['d']):
        t=re.findall(r'([MLCHV])([^MLCHVZ]*)',sub); pts=[]
        for c,a in t:
            n=[float(v) for v in re.findall(r'-?\d*\.?\d+',a)]
            if c in 'ML':
                for i in range(0,len(n),2): pts.append([(n[i],n[i+1]),None,None])
            elif c=='H': pts.append([(n[0],pts[-1][0][1]),None,None])
            elif c=='V': pts.append([(pts[-1][0][0],n[0]),None,None])
            else:
                for i in range(0,len(n),6): pts[-1][2]=(n[i],n[i+1]); pts.append([(n[i+4],n[i+5]),(n[i+2],n[i+3]),None])
        if math.dist(pts[0][0],pts[-1][0])<.05: pts[0][1]=pts[-1][1]; pts.pop()
        sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1); sp.use_cyclic_u=True; sp.resolution_u=10
        for p,(c,l,r) in zip(sp.bezier_points,pts):
            p.handle_left_type=p.handle_right_type='FREE'; p.co=q(c); p.handle_left=q(l or c); p.handle_right=q(r or c)
    cu.extrude=h; cu.bevel_depth=b; cu.bevel_resolution=4; cu.offset=-b*.6 if b else 0
    o=bpy.data.objects.new(name,cu); col.objects.link(o); bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v in me.vertices:
        x,z,d=v.co; v.co=(x,-d,z); v.co.y-=curl(184-z*100) if y>280 else .008  # 큰 숫자는 휘지 않아야 면이 매끈해요
    o=bpy.data.objects.new(name,me); add(o,m); smooth(o)
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.9
    for p in me.polygons:  # 앞면은 평평하게 두어야 접힌 선이 안 생겨요
        if abs(p.normal.y)>.985: p.use_smooth=False
    return o
WEEK={3:('일요일','SUNDAY'),2:('토요일','SATURDAY'),1:('금요일','FRIDAY')}
def page(d):
    f=-.02; o=[slab(f'p{d}',outline(-20,20,300,382,18),f,f+.03,PAPER,.012,1)]
    ko,en=WEEK[d]; g=[glyph(str(d),170,3.45,DAY,.045,.045),glyph(en,296,.31,INK,.02,0),glyph(ko,337,.6,INK,.02,0)]
    for k in g: k.location.y=f-.01
    return o+g
pages={d:page(d) for d in(3,2,1)}
# 손으로 그린 표시: 1일, 2일은 노란 동그라미(성공), 3일은 검은 엑스(실패). 마커 자국처럼 납작하고 도톰하게 올라가요
SUN=tex(mat('sun','#FFC21A',.42,coat=.35),'#FFB800','#FFD23C',-1.2,1.2,.02,0,grain=.12)
PEN=tex(mat('pen','#1E1A17',.45,coat=.3),'#1A1715','#2B2622',-1.2,1.2,.03,0,grain=.12)
def pen(name,P,over,wide,m,lift=0,thin=.34):
    # P: 그림 좌표로 지나가는 점(촘촘하게), over: 타고 넘을 숫자, wide: 굵기, lift: 끝으로 갈수록 떠오르는 높이
    from mathutils.bvhtree import BVHTree
    n=len(P); tree=BVHTree.FromPolygons([v.co+over.location for v in over.data.vertices],[p.vertices for p in over.data.polygons])
    def top(x,z):
        q=[tree.ray_cast(Vector((x+dx,-2,z+dz)),Vector((0,1,0)))[0] for dx in(-wide,0,wide) for dz in(-wide,0,wide)]
        return min([-.02-curl(184-z*100)]+[h.y for h in q if h])
    h=[top(X(x),Z(y)) for x,y in P]
    h=[min(h[max(0,i-n//28):i+n//28+1]) for i in range(n)]
    for _ in range(6): h=[sum(h[max(0,i-n//34):i+n//34+1])/len(h[max(0,i-n//34):i+n//34+1]) for i in range(n)]  # 숫자를 완만하게 타고 넘어요
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=wide; cu.bevel_resolution=8; cu.use_fill_caps=True
    sp=cu.splines.new('POLY'); sp.points.add(n-1)
    for i,((x,y),d) in enumerate(zip(P,h)):
        t=i/(n-1); e=min(i,n-1-i)/(wide*100/math.dist(P[0],P[1])); cap=math.sqrt(max(.02,1-(1-min(1,e))**2))  # 끝은 동그랗게
        sp.points[i].co=(X(x),(d-lift*t)/.6,Z(y),1); sp.points[i].radius=cap*(1+thin/3-thin*t+.05*math.sin(t*7))  # 처음엔 굵고 끝으로 갈수록 가늘어요
    o=bpy.data.objects.new(name,cu); o.scale=(1,.6,1); add(o,m); return o
def ring(cx,cy,rx,ry,start,turn,grow,seed):
    out=[]; n=260
    for i in range(n):
        t=i/(n-1); a=math.radians(start+turn*t); k=1-grow/2+grow*t+.016*math.sin(2*a+seed)+.012*math.sin(3*a+seed*2)
        out.append((cx+rx*k*math.cos(a),cy+ry*k*math.sin(a)))
    return out
def dash(a,b,bow,n=170):  # 살짝 휜 한 획
    dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy)
    return [(a[0]+dx*t-dy/l*bow*math.sin(math.pi*t),a[1]+dy*t+dx/l*bow*math.sin(math.pi*t)) for t in(i/(n-1) for i in range(n))]
pages[1].append(pen('o1',ring(141,171,119,96,-122,398,.10,.6),pages[1][1],.078,SUN,.05)); pages[2].append(pen('o2',ring(139,172,121,96,-70,402,.10,2.4),pages[2][1],.078,SUN,.05))
pages[3]+=[pen('x1',dash((52,92),(230,258),11),pages[3][1],.11,PEN,0,.1),pen('x2',dash((236,86),(50,262),-13),pages[3][1],.11,PEN,.05,.1)]
# 찢긴 종이가 남는 자리의 톱니선. 1일, 2일 장이 같은 선에서 찢겨서 조각은 늘 한 겹만 남아요
J1=[(-20,63),(10,70),(39,61),(76,69),(115,62),(151,71),(193,62),(229,70),(266,62),(300,68)]
stub=lambda n,J,f:slab(n,[(-16,24)]+[(max(-16,min(297,x)),y) for x,y in J]+[(297,24)],f,f+.012,STUB,0)
S1=stub('s1',J1,-.05)
# 위쪽 빨간 묶음
bar=slab('bar',outline(-34,-14,314,50,26,12),-.13,D+.13,RED,.12); bar.modifiers['b'].segments=8
rings=[]
for x in(50,230):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.15,depth=.05,location=(X(x),-.125,Z(20)),rotation=(math.pi/2,0,0)); h=bpy.context.object; add(h,HOLE); bevel(h,.02,3); smooth(h); rings.append(h)
    bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=24,major_radius=.29,minor_radius=.08,location=(X(x),-.10,Z(-6)),rotation=(0,math.pi/2,0)); t=bpy.context.object; t.scale=(1.05,.95,1); add(t,METAL); smooth(t); rings.append(t)
# 각도: 참고 정육면체에서 계산한 값에, 화면에서 오른쪽으로 기울인 각도(ROLL)를 더해요 (CSS 좌표 → Blender 좌표)
ROLL=float(os.environ.get('ROLL',4))
z,x,y=(math.radians(v) for v in(.79+ROLL,20.49,-25.92))
Rc=Matrix.Rotation(z,3,'Z')@Matrix.Rotation(x,3,'X')@Matrix.Rotation(y,3,'Y')
Tm=Matrix(((1,0,0),(0,0,-1),(0,-1,0)))
root.matrix_world=(Tm@Rc@Tm.inverted()).to_4x4()
P=14.356; FW,FH=5.4,5.8
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera=cam
cam.location=(0,-P,0); cam.rotation_euler=(math.pi/2,0,0); cam.data.sensor_fit='VERTICAL'; cam.data.angle=2*math.atan(FH/2/P)
def light(n,loc,size,e,c=(1,1,1)):
    l=bpy.data.lights.new(n,'AREA'); l.size=size; l.energy=e; l.color=c; o=bpy.data.objects.new(n,l); col.objects.link(o); o.location=loc
    o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light('key',(-5,-7,7),5,520); light('fill',(7,-6,1),7,420,(1,.96,.9)); light('under',(1,-5,-7),6,260,(1,.93,.75)); light('rim',(6,3,5),3,200)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=[n for n in w.node_tree.nodes if n.type=='BACKGROUND']; bg=bg[0] if bg else w.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value=(1,.98,.94,1); bg.inputs[1].default_value=.5
r=sc.render; r.engine='CYCLES'; r.film_transparent=True; r.resolution_x=1296; r.resolution_y=1392; r.resolution_percentage=int(scale*100)
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH',4))
sc.view_settings.view_transform='Standard'
cy=sc.cycles; cy.device='CPU'; cy.samples=spp; cy.use_denoising=True; cy.max_bounces=6; cy.use_adaptive_sampling=True
body=block+[bar]+rings
def shot(name,vis,hold):
    for o in [o for p in pages.values() for o in p]+[S1]+body:
        o.hide_render=o not in vis+hold; o.is_holdout=o in hold
    r.filepath=f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
# base: 글자 없는 본체 / bar: 종이 위를 덮는 빨간 묶음과 고리 / day1~3: 종이 한 장씩 / full: 확인용
blank=[slab('blank',outline(-20,20,300,382,18),-.012,.02,PAPER,.012,1)]
pages['x']=blank
if 'base' in layers: shot('base',body+blank,[])
if 'bar' in layers: shot('bar',[bar]+rings,block)
if 'day3' in layers: shot('day3',pages[3]+[S1],body)
if 'day2' in layers: shot('day2',pages[2]+[S1],body)
if 'day1' in layers: shot('day1',pages[1],body)
if 'full' in layers: shot('full',body+pages[3]+[S1],[])
# 찢긴 선이 렌더링 그림에서 어디인지 (%)
bpy.context.view_layer.update()
def scr(x,y,f=-.03):
    v=root.matrix_world@Vector((X(x),f,Z(y))); k=P/(v.y+P); return [round((v.x*k/FW+.5)*100,2),round((.5-v.z*k/FH)*100,2)]
json.dump({'j1':[scr(*p) for p in J1],'tl':scr(-20,60),'m':[[round(v,5) for v in r] for r in root.matrix_world.to_3x3()]},open(f'{out}/cuts.json','w'))
