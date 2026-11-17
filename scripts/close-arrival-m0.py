"""Scope verification and non-overwriting split review packages. No Git mutation."""
from pathlib import Path
import subprocess,json,hashlib,ast,re,zipfile
R=Path.cwd();D=R/'docs/phase-2a-s0-m0';sha=lambda b:hashlib.sha256(b).hexdigest();git=lambda *a:subprocess.check_output(['git',*a],text=True).strip()
initial=json.loads((D/'INITIAL_HASHES.json').read_text(encoding='utf-8-sig'));allowed={'components/museum-prototype/folio-scene.ts','components/museum-prototype/blender-study.ts'}
changed=[e['path'] for e in initial if sha((R/e['path']).read_bytes()).lower()!=e['sha256'].lower()];assert set(changed)==allowed,changed
owners=json.loads((R/'docs/phase-2a-s0-ld1/OWNER_HASHES.json').read_text(encoding='utf-8-sig'));assert all(sha(Path(e['path']).read_bytes()).lower()==e['sha256'].lower() for e in owners)
roots=[R.parent/'billy-portfolio',R.parent/'billy-portfolio/.git-worktree/phase0-museum-foundation',R.parent/'billy-portfolio/.git-worktree/phase1-museum-architecture']
protected='\n'.join('ROOT '+str(p)+'\n'+git('-C',str(p),'rev-parse','HEAD')+'\n'+git('-C',str(p),'status','--short','--branch') for p in roots)+'\n';assert protected.strip()==(R/'docs/phase-2a-s0-ld1/FINAL_PROTECTED_STATUS.txt').read_text(encoding='utf-8-sig').strip();(D/'FINAL_PROTECTED_STATUS.txt').write_text(protected,encoding='utf-8')
assert not git('diff','--cached','--name-only');subprocess.run(['git','diff','--check'],check=True);assert git('rev-parse','HEAD')=='506553382c1e8fbe1d63d2ec5180879b110bb2c8'
tracked=git('ls-tree','-r','--name-only','HEAD').splitlines();(D/'INITIAL_FILE_INVENTORY.txt').write_text('\n'.join(sorted(set(tracked)|{e['path'] for e in initial}))+'\n',encoding='utf-8')
for name in ('FINAL_STATUS.txt','VALIDATION.json','PACKAGE_RECEIPTS.json'):
 if not (D/name).exists():(D/name).write_text('pending',encoding='utf-8')
(D/'FINAL_STATUS.txt').write_text(git('status','--short','--branch','-uall')+'\n',encoding='utf-8');known={e['path'] for e in initial};status=subprocess.check_output(['git','status','--porcelain=v1','-uall'],text=True);added=[line[3:].strip('"') for line in status.splitlines() if line[3:].strip('"') not in known]
assert all(p.startswith(('assets-source/arrival-m0/','public/prototype-assets/arrival-m0/','docs/phase-2a-s0-m0/')) or p in ('playwright.m0.config.ts','tests/e2e/arrival-maquette.spec.ts','scripts/review-m0-inputs.mjs') or (p.startswith('scripts/') and re.search(r'arrival-m0\.(mjs|py)$',p)) or p.endswith(('PHASE_2A_S0_M0_NEUTRAL_MAQUETTE_REPORT.md','MUSEUM-P2A-S0-M0-NEUTRAL-MAQUETTE-001.md')) for p in added),added
docs=[R/'assets-source/arrival-m0/README.md',R/'docs/reports/PHASE_2A_S0_M0_NEUTRAL_MAQUETTE_REPORT.md',R/'docs/handoffs/MUSEUM-P2A-S0-M0-NEUTRAL-MAQUETTE-001.md'];links=[]
for p in docs:
 for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
  if not link.startswith(('http','#')):assert (p.parent/link).exists(),link;links.append(link)
for p in list((R/'assets-source/arrival-m0').glob('*.py'))+[R/'scripts/close-arrival-m0.py']:ast.parse(p.read_text(encoding='utf-8'))
audit=json.loads((D/'evidence/verified-assembly.json').read_text());assert not audit['remaining_intersections_over_1e-5'];assert all(o['nonmanifold_edges']==0 and o['volume']>0 for o in audit['objects']);assert json.loads((D/'NATIVE_RELOAD.json').read_text())['geometry_preserved'];assert json.loads((D/'PLAYWRIGHT_FINAL_RESULT.json').read_text(encoding='utf-8-sig'))['exit']==0
result={'head':git('rev-parse','HEAD'),'branch':git('branch','--show-current'),'starting_dirty_files_checked':len(initial),'changed_starting_files':changed,'all_other_starting_hashes_preserved':True,'owner_files_preserved':3,'protected_status_match':True,'new_files':added,'staged_files':[],'relative_links':len(links),'git_diff_check':True,'python_syntax':True,'manifold_solids':18,'remaining_overlap_volume_above_1e_5':0,'native_reload':True,'artistic_verdict':'C — NOT VALIDATED','decision':'No automatic modeling/PBR/S1 continuation'}
(D/'VALIDATION.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
output=R.parent/'_billy_museum_refs_v1';names=['BILLY_MUSEUM_PHASE_2A_S0_M0_VISUAL_REVIEW_PACKAGE.zip','BILLY_MUSEUM_PHASE_2A_S0_M0_SUPPORTING_SOURCES.zip']
for name in names:assert not (output/name).exists() and not (output/(name+'.sha256')).exists()
primary=set(p for p in D.iterdir() if p.is_file() and p.name!='PACKAGE_RECEIPTS.json');primary.update(p for p in (D/'evidence/final').iterdir() if p.is_file());primary.update(D/'evidence'/n for n in ['verified-assembly.json','corridor-occlusion.json','final-plan.png','final-elevation.png','final-side.png','void-V1.png','void-V2.png','void-V3.png'])
primary.update(docs);primary.update(R/p for p in allowed);primary.update((R/'scripts').glob('*arrival-m0.mjs'));primary.add(R/'scripts/review-m0-inputs.mjs');primary.add(R/'scripts/close-arrival-m0.py');primary.add(R/'playwright.m0.config.ts');primary.add(R/'tests/e2e/arrival-maquette.spec.ts')
support=set(p for root in ['assets-source/arrival-m0','public/prototype-assets/arrival-m0'] for p in (R/root).rglob('*') if p.is_file() and p.suffix not in ('.blend1','.pyc'));receipts=[]
for name,files in zip(names,[primary,support]):
 inventory=[{'path':p.relative_to(R).as_posix(),'bytes':p.stat().st_size,'sha256':sha(p.read_bytes())} for p in sorted(files) if '__pycache__' not in p.parts]
 target=output/name
 with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
  for e in inventory:z.write(R/e['path'],e['path'])
  z.writestr('SHA256_INVENTORY.json',json.dumps(inventory,indent=2));z.writestr('START_HERE.txt','M0 neutral maquette review. Verdict C: art direction not validated. Read report/handoff. Primary includes final actual browser/Blender evidence, audits, scope and changed runtime sources. Supporting ZIP has editable review source, construction/audit scripts and fixed GLBs, including preserved intermediate assembly states. No PBR, animation, private media, environment files, dependencies or build outputs. Extract both to one review root. No D01/S1 approval or automatic continuation. Archive checksum adjacent; per-entry inventory inside.')
 with zipfile.ZipFile(target) as z:
  for e in inventory:assert sha(z.read(e['path']))==e['sha256']
 checksum=sha(target.read_bytes());Path(str(target)+'.sha256').write_text(checksum+'  '+name+'\n',encoding='utf-8');receipts.append({'path':str(target),'bytes':target.stat().st_size,'sha256':checksum,'source_entries':len(inventory),'all_entry_hashes_verified':True})
(D/'PACKAGE_RECEIPTS.json').write_text(json.dumps(receipts,indent=2),encoding='utf-8');print(json.dumps(receipts,indent=2));print('Preserved initial files:',len(initial),'changed:',changed)
