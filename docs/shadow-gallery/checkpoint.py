# Pre-R1 preservation checkpoint of the uncommitted P2B Shadow Gallery (read-only on the repo).
# Usage: python docs/shadow-gallery/checkpoint.py <checkpoint-dir>
# Copies P2B source/runtime/reports/verification/evidence, writes a binary Git diff against HEAD,
# reconciles the owner's untracked files against the P2B inventory, re-hashes the protected
# files, then writes SHA256SUMS.txt and verifies every copy by reading it back.
import hashlib, json, os, shutil, subprocess, sys

repo = os.getcwd()
out = os.path.abspath(sys.argv[1])
os.makedirs(out, exist_ok=False)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=repo, capture_output=True, check=True).stdout


P2B = (
    "components/astra/gallery.ts",
    "assets-source/shadow-gallery/",
    "public/museum/shadow-gallery/",
    "docs/shadow-gallery/",
    "docs/handoffs/PHASE_P2B_SHADOW_GALLERY_HANDOFF.md",
    "docs/reports/PHASE_P2A_FORMAL_CLOSURE_2026-11-20.md",
    "docs/reports/PHASE_P2B_SHADOW_GALLERY_ARCHITECTURAL_PRODUCTION_REPORT.md",
)
# Exploratory iteration frames stay in place (they are not part of the delivered P2B state).
SKIP = ("docs/shadow-gallery/evidence/iter/",)
untracked = git("ls-files", "--others", "--exclude-standard", "-z").decode().split("\0")
untracked = [u for u in untracked if u]
p2b = [u for u in untracked if u.startswith(P2B) and not u.startswith(SKIP)]
owner = [u for u in untracked if not u.startswith(P2B)]
tracked = git("diff", "--name-only", "HEAD").decode().split()

# 1. Owner reconciliation against the P2B "before" inventory.
before = {
    e["path"]: e
    for e in json.load(
        open(
            os.path.join(repo, "docs/shadow-gallery/verification/owner-untracked-before.json"),
            encoding="utf-8-sig",
        )
    )
}
now = {u: sha(os.path.join(repo, u)) for u in owner}
changed = [u for u in owner if u in before and before[u]["sha256"] != now[u]]
missing = [u for u in before if u not in now]
new = [u for u in owner if u not in before]
for u in changed + new:  # preserve any difference without touching the original
    d = os.path.join(out, "owner-differences", u)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copy2(os.path.join(repo, u), d)

# 2. Protected (Light Court) and approved Option A hashes.
prot = json.load(
    open(
        os.path.join(repo, "docs/shadow-gallery/verification/protected-and-option-a-after.json"),
        encoding="utf-8-sig",
    )
)
protected = [
    {"path": e["path"], "expected": e["expected"], "actual": sha(os.path.join(repo, e["path"]))}
    for e in prot
]
for e in protected:
    e["match"] = e["expected"] == e["actual"]

# 3. Copy the P2B work and a binary diff of the tracked changes.
files = sorted(set(p2b + tracked))
for u in files:
    d = os.path.join(out, "files", u)
    os.makedirs(os.path.dirname(d), exist_ok=True)
    shutil.copy2(os.path.join(repo, u), d)
open(os.path.join(out, "tracked.diff"), "wb").write(git("diff", "--binary", "HEAD"))

receipt = {
    "created": __import__("datetime").datetime.now().astimezone().isoformat(timespec="seconds"),
    "repo": repo,
    "branch": git("rev-parse", "--abbrev-ref", "HEAD").decode().strip(),
    "head": git("rev-parse", "HEAD").decode().strip(),
    "trackedModified": tracked,
    "p2bFiles": len(p2b),
    "skippedInPlace": list(SKIP),
    "owner": {
        "untracked": len(owner),
        "reference": len(before),
        "changed": changed,
        "missing": missing,
        "new": new,
    },
    "protected": protected,
    "protectedAllMatch": all(e["match"] for e in protected),
    "restore": "Copy files/<path> back to the repository path; tracked.diff applies to HEAD with `git apply --binary`.",
}
json.dump(receipt, open(os.path.join(out, "RECEIPT.json"), "w", encoding="utf-8"), indent=2)

# 4. Manifest and read-back verification.
sums = []
for root, _, names in os.walk(out):
    for n in names:
        p = os.path.join(root, n)
        r = os.path.relpath(p, out).replace(os.sep, "/")
        if r != "SHA256SUMS.txt":
            sums.append((r, sha(p)))
sums.sort()
with open(os.path.join(out, "SHA256SUMS.txt"), "w", encoding="utf-8", newline="\n") as f:
    for r, h in sums:
        f.write(f"{h}  {r}\n")
bad = []
for u in files:
    if sha(os.path.join(repo, u)) != sha(os.path.join(out, "files", u)):
        bad.append(u)
for r, h in sums:
    if sha(os.path.join(out, r)) != h:
        bad.append(r)
print(
    json.dumps(
        {
            "checkpoint": out,
            "files": len(files),
            "manifest": len(sums),
            "copyMismatches": bad,
            "owner": receipt["owner"] | {"changed": len(changed), "missing": len(missing), "new": len(new)},
            "protectedAllMatch": receipt["protectedAllMatch"],
            "bytes": sum(os.path.getsize(os.path.join(out, r)) for r, _ in sums),
        },
        indent=1,
    )
)
