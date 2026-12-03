param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (!(Test-Path (Join-Path $root 'pom.xml'))) { throw 'Project root must contain pom.xml.' }
$manifest = Get-Content -Raw (Join-Path $PSScriptRoot 'manifest.json') | ConvertFrom-Json
foreach ($entry in $manifest) {
  $dst = Join-Path $root $entry.path
  $src = Join-Path (Join-Path $PSScriptRoot 'files') $entry.path
  if (!(Test-Path -LiteralPath $dst)) { throw "Missing original file: $($entry.path)" }
  $current = (Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant()
  if (($entry.allowed -notcontains $current) -and ($entry.target -ne $current)) { throw "Local changes detected, no files copied: $($entry.path)" }
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash.ToLowerInvariant() -ne $entry.target) { throw "Invalid patch file: $($entry.path)" }
}
$backup = Join-Path $root ('phase6-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
foreach ($entry in $manifest) {
  $dst = Join-Path $root $entry.path
  $save = Join-Path $backup $entry.path
  New-Item -ItemType Directory -Path (Split-Path -Parent $save) -Force | Out-Null
  Copy-Item -LiteralPath $dst -Destination $save
}
try {
  foreach ($entry in $manifest) {
    $dst = Join-Path $root $entry.path
    Copy-Item -LiteralPath (Join-Path (Join-Path $PSScriptRoot 'files') $entry.path) -Destination $dst -Force
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant() -ne $entry.target) { throw "Copy verification failed: $($entry.path)" }
  }
} catch {
  foreach ($entry in $manifest) {
    Copy-Item -LiteralPath (Join-Path $backup $entry.path) -Destination (Join-Path $root $entry.path) -Force
  }
  throw
}
Write-Host "Applied $($manifest.Count) source/test files. Backup: $backup"
Write-Host 'Rebuild with mvn -DskipTests package, then restart using your existing deployment script.'
