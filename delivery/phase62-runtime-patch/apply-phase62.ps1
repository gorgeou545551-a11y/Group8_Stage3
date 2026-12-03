param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (!(Test-Path -LiteralPath (Join-Path $root 'pom.xml'))) { throw 'Project root must contain pom.xml.' }
$manifest = @(Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'manifest.json') | ConvertFrom-Json)
$changed = @()
foreach ($entry in $manifest) {
  $dst = Join-Path $root $entry.path
  $src = Join-Path (Join-Path $PSScriptRoot 'files') $entry.path
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash.ToLowerInvariant() -ne $entry.target) { throw "Invalid patch file: $($entry.path)" }
  if (Test-Path -LiteralPath $dst) {
    $current = (Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant()
    if ($entry.target -eq $current) { continue }
    if ($entry.allowed -notcontains $current) { throw "Local changes detected; no source files copied: $($entry.path)" }
  } elseif (!$entry.allowMissing) { throw "Missing original file; no source files copied: $($entry.path)" }
  $changed += $entry
}
if ($changed.Count -eq 0) { Write-Host 'Already at Phase 6.2.'; exit 0 }
$backup = Join-Path $root ('phase62-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
$existing = @{}
foreach ($entry in $changed) {
  $dst = Join-Path $root $entry.path
  $save = Join-Path $backup $entry.path
  $existing[$entry.path] = Test-Path -LiteralPath $dst
  if ($existing[$entry.path]) {
    New-Item -ItemType Directory -Path (Split-Path -Parent $save) -Force | Out-Null
    Copy-Item -LiteralPath $dst -Destination $save
  }
}
$applied = @()
try {
  foreach ($entry in $changed) {
    $dst = Join-Path $root $entry.path
    New-Item -ItemType Directory -Path (Split-Path -Parent $dst) -Force | Out-Null
    $applied += $entry
    Copy-Item -LiteralPath (Join-Path (Join-Path $PSScriptRoot 'files') $entry.path) -Destination $dst -Force
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant() -ne $entry.target) { throw "Copy verification failed: $($entry.path)" }
  }
} catch {
  foreach ($entry in $applied) {
    $dst = Join-Path $root $entry.path
    if ($existing[$entry.path]) { Copy-Item -LiteralPath (Join-Path $backup $entry.path) -Destination $dst -Force }
    elseif (Test-Path -LiteralPath $dst) { Remove-Item -LiteralPath $dst -Force }
  }
  throw
}
Write-Host "Applied $($changed.Count) Phase 6.2 files. Backup: $backup"
Write-Host 'Run mvn clean -DskipTests package only after the previous Java process has stopped.'
