# CP1 engineering checkpoint reproduction

This checkpoint preserves a research prototype, not accepted Arrival artwork. Direct Three.js and Blender/glTF integration are validated. LD1 found a core art direction bottleneck; AD1 is not final art direction; M0 is an engineering pass and artistic fail. D01 remains NOT ACCEPTED. Eclipse/S1 is NOT AUTHORIZED.

## Application checkout

Use Node >=24 (verified locally: 26.7.0), npm 11.19.0 and the committed package-lock.json. Run `npm ci`, then `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` (the default Next.js Turbopack build). Do not substitute a webpack build. Versions remain pinned: Next16.4.3, React19.3.1, TypeScript6.0.3 and Three0.187.0. No global tool or dependency upgrade is part of CP1.

The initial CP1 build reported a Next.js security-upgrade notice after route generation; an unchanged retry succeeded. Investigate and separately authorize a supported security update before deployment. A successful retry does not resolve the reported vulnerability. CP1 authorizes no deployment.

Start with process-scoped `BILLY_MUSEUM_PROTOTYPE=1` and `npm run start -- --hostname 127.0.0.1 --port 3210`. PowerShell syntax: `$env:BILLY_MUSEUM_PROTOTYPE='1'`. Visit `/prototype/arrival/en` or `/vi`. Without that server-side flag the route must return404. The isolated route is dynamic/noindex; the existing homepage and professional routes retain their source. Prototype public assets are original code-owned art, not private evidence. Their static URLs are not authentication-protected by the page flag.

## Retained asset modes

Default R2 is procedural. `?asset=a1` selects the A1 negative-control atlas; `a2`, `c1a`, `c1b`, `c1a-clay`, `c1b-clay`, `p1-g1`, `p1-silhouette`, `p1`, `m0`, and `m0-silhouette` retain their fixed local paths. Ten GLBs and the five PNGs referenced by authored-study.ts are included directly. GLBs have embedded images/buffers and no external URIs. No Blender installation, generation, CDN or private source is needed to build or display these modes.

Focused browser tests use `playwright.prototype.config.ts` on3210; Chrome must already be installed. `playwright.m0.config.ts` uses3211. Start a matching server explicitly. Historical tests may contain fixed3210 URLs. Use a NEW external `--output` directory for every run to preserve earlier traces. No-JavaScript, context-loss, keyboard navigation and asset-failure coverage are in the retained suites. Artistic fidelity and animated GPU performance are not established by these tests.

## Authoring and historical research

Small original authoring scripts, input JSON, provenance READMEs and verification/capture scripts are committed. Editable .blend projects, bake sources, intermediate exports, historical reports, screenshots and packages are preserved separately rather than inflating Git. The external CP1 preservation directory is `F:\Coding\Web development\Personal Portfolio\_billy_museum_checkpoints\PHASE_2A_S0_CP1_20261117_065729`.

`INVENTORY.json`, `BACKUP_MANIFEST.json` and `BACKUP_RECEIPT.json` there identify every original preserved path and hash. Restore selected `preserved/` inputs to a NEW scratch directory before running historical authoring/capture tools. Do not run generators over review assets. Some tools use fixed Windows locations, expect prior .blend/data/evidence inputs or write named historical outputs; they are preserved research automation, not an unattended portable pipeline. Their output directories and inputs must be reviewed first. `assets-source/*/README.md` explains each chain. The M0 authoring chain is construction, clearance, joint resolution, seam repair and review-camera verification; final GLBs are already committed.

The installed authoring executable was Blender5.3 at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`; Python/Pillow/NumPy were used by A1. Neither authoring toolchain nor regeneration is required at application runtime. Original geometry/maps are project-authored; no purchased model, downloaded texture, client screenshot, portrait or concept-image texture is used in these runtime studies. Preserved provenance is historical evidence, not a legal warranty or artistic approval.

The preservation copy is on the same physical drive: it protects working files but is not off-device disaster recovery. Arrange a separately approved off-device copy. Future integration must keep creative code outside the server-only publication DAL, align public fixtures with Phase1C DTOs, replace rejected art only after owner approval and preserve Phase1B media eligibility rules. No merge, Phase2B implementation, VR1 or S1 starts through this checkpoint.
