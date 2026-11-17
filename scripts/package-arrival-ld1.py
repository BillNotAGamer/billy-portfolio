"""Split LD1 visual/source review archives, explicit paths, no overwrite, read-back SHA checks."""
from pathlib import Path
import hashlib,json,zipfile,datetime
ROOT=Path.cwd().resolve();OUT=Path(r'F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1')
assert ROOT.name=='billy-portfolio-museum-2a'
digest=lambda data:hashlib.sha256(data).hexdigest()
primary=set(p for p in (ROOT/'docs/phase-2a-s0-ld1').rglob('*') if p.is_file() and p.name!='PACKAGE_RECEIPTS.json')
for relative in ['AGENTS.md','docs/reports/PHASE_2A_S0_LD1_LOOKDEV_DIAGNOSTIC_REPORT.md','docs/handoffs/MUSEUM-P2A-S0-LD1-LOOKDEV-DIAGNOSTIC-001.md','docs/museum-architecture/phase-1d/05_VISUAL_FIDELITY_ACCEPTANCE_RUBRIC.md','docs/museum-foundation/references/visual-v1/concepts/01_arrival_editorial_sculptural.png','docs/phase-2a-s0-p1/GEOMETRY_LANDMARKS.json','docs/reports/PHASE_2A_S0_P1_FOLIO_CORE_HERO_PRODUCTION_REPORT.md','components/museum-prototype/folio-scene.ts','components/museum-prototype/blender-study.ts','components/museum-prototype/paper-backdrop.ts']:
    primary.add(ROOT/relative)
primary.update((ROOT/'scripts').glob('*arrival-ld1.mjs'));primary.add(ROOT/'scripts/package-arrival-ld1.py')
primary.update(p for p in (ROOT/'assets-source/arrival-ld1').iterdir() if p.suffix in ('.py','.md'))
support=set(p for p in (ROOT/'assets-source/arrival-ld1').iterdir() if p.suffix in ('.blend','.exr','.py','.md'))
for relative in ['assets-source/arrival-p1/g2/hero-delivery.blend','public/prototype-assets/arrival-p1/hero-optimized.glb','assets-source/arrival-p1/README.md','docs/phase-2a-s0-p1/GLB_VALIDATION.json']:
    support.add(ROOT/relative)
names=['BILLY_MUSEUM_PHASE_2A_S0_LD1_VISUAL_REVIEW_PACKAGE.zip','BILLY_MUSEUM_PHASE_2A_S0_LD1_SUPPORTING_SOURCES.zip']
for name in names:
    assert not (OUT/name).exists(),f'Archive exists: {name}'
    assert not (OUT/(name+'.sha256')).exists(),f'Checksum exists: {name}'
receipts=[]
for name,files,kind in zip(names,[primary,support],['compact visual review','supporting native/source/linear renders']):
    inventory=[]
    for p in sorted(files):
        relative=p.resolve().relative_to(ROOT).as_posix()
        assert not any(part in ('node_modules','.git','.next','__pycache__','test-results') or part.startswith('.env') for part in p.parts)
        assert p.suffix not in ('.blend1','.pyc','.pem','.key')
        data=p.read_bytes();inventory.append({'path':relative,'bytes':len(data),'sha256':digest(data)})
    target=OUT/name
    with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED,compresslevel=7) as archive:
        for item in inventory:archive.write(ROOT/item['path'],item['path'])
        archive.writestr('PACKAGE_INVENTORY.json',json.dumps(inventory,indent=2))
        archive.writestr('REVIEW_README.txt',f'LD1 {kind}. Verdict B: core art direction bottleneck. D01 NOT ACCEPTED; S1 unauthorized. Read LD1 report/handoff. Raw Chrome captures unchanged; Cycles beauty is offline geometry-matched evidence without DOM type. No browser experiment. Primary contains visual review; support carries editable Blender/EXR/P1 inputs. Extract both at the same review root to resolve source paths. Native images are packed. Inherited P1 context links may point to its full preserved repository/package; its historical galleries are not duplicated. Archive checksum is adjacent; per-entry source SHA is in PACKAGE_INVENTORY.json. No secrets/env/private portrait/client media/dependencies/build output. Supporting files are original study assets, not production-approved art.')
    with zipfile.ZipFile(target) as archive:
        assert len(archive.infolist())==len(inventory)+2
        for item in inventory:
            assert digest(archive.read(item['path']))==item['sha256'],item['path']
            assert digest((ROOT/item['path']).read_bytes())==item['sha256'],'Source changed during packaging'
    checksum=digest(target.read_bytes())
    with (OUT/(name+'.sha256')).open('x',encoding='utf8') as f:f.write(checksum+'  '+name+'\n')
    receipts.append({'kind':kind,'path':str(target),'bytes':target.stat().st_size,'sha256':checksum,'source_entries':len(inventory),'total_entries':len(inventory)+2,'every_entry_verified':True})
receipt={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'packages':receipts,'self_hash_note':'This receipt is outside both archives to avoid circular hashing.'}
(ROOT/'docs/phase-2a-s0-ld1/PACKAGE_RECEIPTS.json').write_text(json.dumps(receipt,indent=2));print(json.dumps(receipt,indent=2))
