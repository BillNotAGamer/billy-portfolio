"""Independent standard-library inspection of actual GLB bytes and locked geometry parity."""
import json,struct,hashlib
from pathlib import Path
ROOT=Path.cwd();RUN=ROOT/'public/prototype-assets/arrival-p1'
def read(name):
    raw=(RUN/name).read_bytes();assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
    length,kind=struct.unpack_from('<II',raw,12);assert kind==0x4e4f534a
    doc=json.loads(raw[20:20+length]);blen,bkind=struct.unpack_from('<II',raw,20+length);assert bkind==0x004e4942
    return doc,raw[28+length:28+length+blen]
def geometry(doc,data):
    def digest(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]*{5126:4,5125:4,5123:2,5121:1}[a['componentType']]
        offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',n)
        return hashlib.sha256(b''.join(data[offset+k*stride:offset+k*stride+n] for k in range(a['count']))).hexdigest()
    return {m['name']:[{key:digest(p['attributes'][key]) for key in ('POSITION','NORMAL','TEXCOORD_0')} for p in m['primitives']] for m in doc['meshes']}
before,bdata=read('g1-locked.glb');after,adata=read('hero-optimized.glb')
g1=geometry(before,bdata);g2=geometry(after,adata)
assert g1==g2,'G2 changed locked geometry/normal/UV buffers'
assert not any('uri' in b for b in after['buffers'])
images=[]
for image in after['images']:
    assert 'uri' not in image
    v=after['bufferViews'][image['bufferView']];raw=adata[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    assert raw[:8]==b'\x89PNG\r\n\x1a\n';size=struct.unpack('>II',raw[16:24]);assert size==(512,512),size
    images.append({'name':image.get('name'),'dimensions':size,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
result={'geometry_position_normal_uv_parity':True,'mesh_count':len(g2),'geometry_hashes':g2,'images':images,'embedded_texture_bytes':sum(i['bytes'] for i in images),'external_uris':False,'glb_bytes':(RUN/'hero-optimized.glb').stat().st_size,'sha256':hashlib.sha256((RUN/'hero-optimized.glb').read_bytes()).hexdigest(),'extensions':after.get('extensionsUsed',[])}
(ROOT/'docs/phase-2a-s0-p1/GLB_VALIDATION.json').write_text(json.dumps(result,indent=2));print(json.dumps({k:v for k,v in result.items() if k not in ('geometry_hashes','images')},indent=2))
