"""Fetch the CC0 source assets used by the Museum and record their provenance.

  python assets-source/museum/fetch_assets.py            # download what is missing, verify hashes
  python assets-source/museum/fetch_assets.py --verify   # offline: check files against the manifest

Sources: Poly Haven (https://polyhaven.com/license) and ambientCG
(https://docs.ambientcg.com/license/), both CC0 1.0. Nothing here ships to browsers:
process_assets.py derives the runtime files. Output: external/<id>/ and external/manifest.json.
"""

import hashlib, io, json, pathlib, sys, urllib.request, zipfile

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "external"
MANIFEST = OUT / "manifest.json"
UA = {"User-Agent": "asset-fetch/1.0"}
CC0 = "CC0-1.0"

# id -> (role, resolution, maps)
POLYHAVEN_TEXTURES = {
    "sandstone_cracks": ("limestone base", "2k", ("Diffuse", "nor_gl", "Rough")),
    "red_plaster_weathered": ("oxide mottling", "2k", ("Diffuse", "nor_gl", "Rough")),
}
AMBIENTCG = {
    "Marble024": ("polished floor", "2K-JPG"),
    "Marble007": ("polished floor clouding", "2K-JPG"),
    "Rust009": ("oxide base", "2K-JPG"),
    "Metal025": ("bronze patina", "2K-JPG"),
    "Rocks006": ("planter pebbles", "1K-JPG"),
    "LeafSet010": ("scanned palmate leaves", "2K-PNG"),
    "Bark014": ("tree bark", "1K-JPG"),
    "Grass004": ("lawn", "1K-JPG"),
}
POLYHAVEN_MODELS = {
    "namaqualand_boulder_05": ("court boulder", "1k"),
    "shrub_02": ("terrace shrub", "1k"),
    "grass_medium_02": ("planter grass", "1k"),
}
# Extra maps that the packaged glTF omits.
MODEL_MAPS = {"grass_medium_02": ("Alpha", "dry_diff"), "shrub_02": ("Alpha",)}
HDRIS = {"kloppenheim_06_puresky": ("golden-hour sky", "4k")}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300).read()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def put(aid, name, data, url):
    p = OUT / aid / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(data)
    return {"path": p.relative_to(HERE).as_posix(), "bytes": len(data), "sha256": digest(data), "url": url}


def verify():
    man = json.loads(MANIFEST.read_text(encoding="utf-8"))
    bad = []
    for a in man["assets"]:
        for f in a["files"]:
            p = HERE / f["path"]
            if not p.is_file() or digest(p.read_bytes()) != f["sha256"]:
                bad.append(f["path"])
    print("verified", sum(len(a["files"]) for a in man["assets"]), "files;", "mismatches:", bad or "none")
    return not bad


def main():
    if "--verify" in sys.argv:
        sys.exit(0 if verify() else 1)
    OUT.mkdir(exist_ok=True)
    assets = []
    old = {a["id"]: a for a in json.loads(MANIFEST.read_text(encoding="utf-8"))["assets"]} if MANIFEST.is_file() else {}

    def keep(aid):
        a = old.get(aid)
        if a and all((HERE / f["path"]).is_file() for f in a["files"]):
            assets.append(a)
            return True
        return False

    def record(aid, role, page, files):
        assets.append({"id": aid, "role": role, "source": page, "license": CC0, "files": files})
        print("fetched", aid, round(sum(f["bytes"] for f in files) / 1e6, 1), "MB", flush=True)

    for aid, (role, res, maps) in POLYHAVEN_TEXTURES.items():
        if keep(aid):
            continue
        info = json.loads(get("https://api.polyhaven.com/files/" + aid))
        files = []
        for m in maps:
            url = info[m][res]["jpg"]["url"]
            files.append(put(aid, url.rsplit("/", 1)[1], get(url), url))
        record(aid, role, "https://polyhaven.com/a/" + aid, files)
    for aid, (role, res) in AMBIENTCG.items():
        if keep(aid):
            continue
        url = f"https://ambientcg.com/get?file={aid}_{res}.zip"
        z = zipfile.ZipFile(io.BytesIO(get(url)))
        files = []
        for n in z.namelist():
            low = n.lower()
            if any(t in low for t in ("color", "normalgl", "roughness", "opacity", "ambientocclusion", "metalness")) and low.endswith((".jpg", ".png")) and "preview" not in low:
                files.append(put(aid, pathlib.PurePosixPath(n).name, z.read(n), url))
        record(aid, role, "https://ambientcg.com/view?id=" + aid, files)
    for aid, (role, res) in POLYHAVEN_MODELS.items():
        if keep(aid):
            continue
        info = json.loads(get("https://api.polyhaven.com/files/" + aid))
        g = info["gltf"][res]["gltf"]
        files = [put(aid, g["url"].rsplit("/", 1)[1], get(g["url"]), g["url"])]
        for rel, v in g["include"].items():
            files.append(put(aid, rel, get(v["url"]), v["url"]))
        for m in MODEL_MAPS.get(aid, ()):
            url = info[m][res]["png" if m == "Alpha" else "jpg"]["url"]
            files.append(put(aid, url.rsplit("/", 1)[1], get(url), url))
        record(aid, role, "https://polyhaven.com/a/" + aid, files)
    for aid, (role, res) in HDRIS.items():
        if keep(aid):
            continue
        url = json.loads(get("https://api.polyhaven.com/files/" + aid))["hdri"][res]["hdr"]["url"]
        record(aid, role, "https://polyhaven.com/a/" + aid, [put(aid, url.rsplit("/", 1)[1], get(url), url)])
    MANIFEST.write_text(
        json.dumps(
            {
                "note": "External CC0 source assets. Runtime derivatives and their inputs are listed in runtime-manifest.json (process_assets.py).",
                "licenses": {CC0: ["https://polyhaven.com/license", "https://docs.ambientcg.com/license/"]},
                "assets": assets,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    verify()


main()
