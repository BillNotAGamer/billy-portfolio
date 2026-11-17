$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$taskRoot = (Get-Item -LiteralPath '.').FullName
$archivePath = 'F:\Coding\Web development\Personal Portfolio\_billy_museum_refs_v1\BILLY_MUSEUM_PHASE_2A_S0_P1_FOLIO_CORE_HERO_PRODUCTION_REVIEW_PACKAGE.zip'
if (Test-Path -LiteralPath $archivePath) { throw 'Review archive already exists; do not overwrite it.' }
if (Test-Path -LiteralPath ($archivePath + '.sha256')) { throw 'Review checksum already exists.' }
if ((git branch --show-current) -ne 'phase-2a/museum-creative-prototype') { throw 'Wrong branch' }
if ((git rev-parse HEAD) -ne '506553382c1e8fbe1d63d2ec5180879b110bb2c8') { throw 'Unexpected HEAD' }
$groups = @(
  'assets-source/arrival-p1', 'public/prototype-assets/arrival-p1', 'docs/phase-2a-s0-p1',
  'components/museum-prototype', 'app/(prototype)/prototype/arrival/[locale]'
)
$explicit = @(
  'AGENTS.md', 'package.json', 'package-lock.json', 'playwright.prototype.config.ts',
  'tests/e2e/arrival-production.spec.ts',
  'docs/reports/PHASE_2A_S0_P1_FOLIO_CORE_HERO_PRODUCTION_REPORT.md',
  'docs/handoffs/MUSEUM-P2A-S0-P1-HERO-ASSET-PRODUCTION-001.md',
  'docs/museum-foundation/02_CREATIVE_VISION_AND_REFERENCE_MANIFEST.md',
  'docs/museum-foundation/references/visual-v1/manifest.json',
  'docs/museum-architecture/phase-1d/01_CREATIVE_JOURNEY_AND_SCENE_BLUEPRINT.md',
  'docs/museum-architecture/phase-1d/05_VISUAL_FIDELITY_ACCEPTANCE_RUBRIC.md',
  'docs/museum-architecture/phase-1d/06_PERFORMANCE_ACCESSIBILITY_BUDGETS.md'
)
$candidates = @()
foreach ($group in $groups) { $candidates += Get-ChildItem -LiteralPath (Join-Path $taskRoot $group) -Recurse -File }
foreach ($relative in $explicit) { $candidates += Get-Item -LiteralPath (Join-Path $taskRoot $relative) }
$candidates += Get-ChildItem -LiteralPath (Join-Path $taskRoot 'scripts') -File | Where-Object { $_.Name -match 'arrival-p1' }
$files = @($candidates | Sort-Object FullName -Unique | Where-Object {
  $_.FullName -notmatch '\.blend1$|\.pyc$|[\\/]__pycache__[\\/]|REVIEW_PACKAGE_RECEIPT\.json$'
})
$inventory = foreach ($file in $files) {
  if (-not $file.FullName.StartsWith($taskRoot + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'File escapes prototype root' }
  $relative = $file.FullName.Substring($taskRoot.Length + 1).Replace('\', '/')
  if ($relative -match '(^|/)(node_modules|\.next|\.git|test-results|playwright-report|\.env[^/]*)(/|$)|\.(pem|key)$') { throw ('Excluded path: ' + $relative) }
  [pscustomobject]@{ path = $relative; bytes = $file.Length; sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$stream = [IO.File]::Open($archivePath, [IO.FileMode]::CreateNew)
$zip = [IO.Compression.ZipArchive]::new($stream, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($item in $inventory) { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, (Join-Path $taskRoot $item.path), $item.path, [IO.Compression.CompressionLevel]::Optimal) | Out-Null }
  foreach ($textEntry in @(
    @{ name = 'PACKAGE_INVENTORY.json'; value = ($inventory | ConvertTo-Json -Depth 5) },
    @{ name = 'REVIEW_README.txt'; value = "P1 actual source and evidence review package. D01 OPEN, recommendation HOLD; S1 unauthorized. Read the P1 report and handoff. All application captures are actual Chrome renders. Blender previews are diagnostic. Compare verified/ versus the approved concept. Native editable final source: g2/hero-delivery.blend; runtime: hero-optimized.glb. Original experimental exports remain for reproducibility. Source package/lock modifications are inherited S0 context. No commit/deploy. PACKAGE_INVENTORY.json records source-entry SHA-256. Archive SHA is adjacent to ZIP, avoiding circular self-hashing. Private media/env/dependencies/build output/backups excluded. Some governance context links point to the full repository; context is intentionally bounded." }
  )) {
    $entry = $zip.CreateEntry($textEntry.name)
    $writer = [IO.StreamWriter]::new($entry.Open(), [Text.UTF8Encoding]::new($false))
    try { $writer.Write($textEntry.value) } finally { $writer.Dispose() }
  }
} finally { $zip.Dispose(); $stream.Dispose() }
$verify = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
  if ($verify.Entries.Count -ne ($inventory.Count + 2)) { throw 'Archive inventory count mismatch' }
  foreach ($item in $inventory) {
    $entry = $verify.GetEntry($item.path)
    if (-not $entry -or $entry.Length -ne $item.bytes) { throw ('Archive entry mismatch: ' + $item.path) }
    $entryStream = $entry.Open(); $hasher = [Security.Cryptography.SHA256]::Create()
    try { $actual = [BitConverter]::ToString($hasher.ComputeHash($entryStream)).Replace('-', '').ToLowerInvariant() } finally { $hasher.Dispose(); $entryStream.Dispose() }
    if ($actual -ne $item.sha256) { throw ('Archive hash mismatch: ' + $item.path) }
  }
} finally { $verify.Dispose() }
$checksum = (Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant()
$checksumStream = [IO.File]::Open(($archivePath + '.sha256'), [IO.FileMode]::CreateNew)
$checksumWriter = [IO.StreamWriter]::new($checksumStream, [Text.UTF8Encoding]::new($false))
try { $checksumWriter.WriteLine($checksum + '  ' + [IO.Path]::GetFileName($archivePath)) } finally { $checksumWriter.Dispose(); $checksumStream.Dispose() }
$receipt = [pscustomobject]@{ archive = $archivePath; bytes = (Get-Item -LiteralPath $archivePath).Length; sha256 = $checksum; sourceEntries = $inventory.Count; totalEntries = $inventory.Count + 2; everySourceEntryHashVerified = $true; head = (git rev-parse HEAD); utc = [DateTimeOffset]::UtcNow.ToString('o') }
$receipt | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $taskRoot 'docs/phase-2a-s0-p1/REVIEW_PACKAGE_RECEIPT.json')
$receipt | ConvertTo-Json
