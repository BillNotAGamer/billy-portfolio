# P2B-R1 integrity: protected / Option A hashes, owner files, and source -> runtime closure.
# Usage: python -I docs/shadow-gallery/verify_r1.py <out.json>
import hashlib, json, os, re, struct, subprocess, sys

out = sys.argv[1]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
V = "docs/shadow-gallery/verification/"
prot = json.load(open(V + "protected-and-option-a-after.json", encoding="utf-8-sig"))
protected = [{"path": e["path"], "match": sha(e["path"]) == e["expected"]} for e in prot]
before = {e["path"]: e["sha256"] for e in json.load(open(V + "owner-untracked-before.json", encoding="utf-8-sig"))}
owner_bad = [p for p, h in before.items() if not os.path.exists(p) or sha(p) != h]

# GLB material / mesh inventory read straight from the glTF JSON chunk.
raw = open("public/museum/shadow-gallery/gallery.glb", "rb").read()
n = struct.unpack_from("<I", raw, 12)[0]
gltf = json.loads(raw[20 : 20 + n])
glb_materials = sorted(m["name"] for m in gltf.get("materials", []))
images = gltf.get("images", [])
runtime = open("components/astra/gallery.ts", encoding="utf-8").read()
mapped = set(re.findall(r"\b(SG_[A-Za-z]+):", runtime))
cfg = json.load(open("assets-source/shadow-gallery/shadow-gallery.json", encoding="utf-8"))
pub = "public/museum/shadow-gallery/"
files = ["gallery.glb", cfg["lightmap"]["daylight"], cfg["lightmap"]["light"]]
inv = json.load(open("assets-source/shadow-gallery/shadow-gallery-inventory.json", encoding="utf-8"))
inv_materials = sorted({m for k, v in inv.items() if isinstance(v, dict) for m in v.get("materials", [])})
tracked_diff = subprocess.run(["git", "diff", "--name-only", "HEAD"], capture_output=True, text=True).stdout.split()
result = {
    "protectedAndOptionA": {"checked": len(protected), "allMatch": all(e["match"] for e in protected), "rows": protected},
    "ownerUntracked": {"checked": len(before), "changedOrMissing": owner_bad},
    "runtimeAssets": {f: {"bytes": os.path.getsize(pub + f), "sha256": sha(pub + f)} for f in files},
    "glb": {
        "materials": glb_materials,
        "embeddedImages": len(images),
        "meshes": [m["name"] for m in gltf.get("meshes", [])],
        "allMaterialsMappedInRuntime": all(m in mapped for m in glb_materials),
        "inventoryMaterialsMatchGlb": inv_materials == glb_materials,
    },
    "source": {
        f: {"bytes": os.path.getsize(f), "sha256": sha(f)}
        for f in [
            "assets-source/shadow-gallery/author_shadow_gallery.py",
            "assets-source/shadow-gallery/shadow-gallery.json",
            "assets-source/shadow-gallery/shadow-gallery.blend",
            "assets-source/shadow-gallery/shadow-gallery-inventory.json",
            "components/astra/gallery.ts",
            "components/astra/scene.ts",
        ]
    },
    "trackedModified": tracked_diff,
}
json.dump(result, open(out, "w", encoding="utf-8"), indent=1)
print(json.dumps({k: (v if k != "protectedAndOptionA" else {"checked": v["checked"], "allMatch": v["allMatch"]}) for k, v in result.items() if k != "source"}, indent=1))
