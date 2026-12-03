param([Parameter(Mandatory=$true)][string]$ProjectRoot)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
if (-not (Test-Path -LiteralPath (Join-Path $root 'pom.xml'))) { throw 'Project root must contain pom.xml.' }
# Object-root JSON is intentional: no array-wrapping of ConvertFrom-Json output in Windows PowerShell 5.1.
$manifest = ConvertFrom-Json -InputObject (Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'manifest.json'))
if ($manifest.version -ne '6.2.1' -or $manifest.files.Count -ne 6) { throw 'Unexpected manifest.' }
$changed = @()
foreach ($entry in $manifest.files) {
  if ($entry.path -isnot [string] -or $entry.path -notmatch '^src/main/resources/' -or $entry.path -match '\.\.') { throw 'Invalid scalar file path.' }
  $relative = $entry.path.Replace('/', [IO.Path]::DirectorySeparatorChar)
  $dst = Join-Path -Path $root -ChildPath $relative
  $src = Join-Path -Path (Join-Path $PSScriptRoot 'files') -ChildPath $relative
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash.ToLowerInvariant() -ne $entry.target) { throw "Invalid patch file: $relative" }
  if (-not (Test-Path -LiteralPath $dst -PathType Leaf)) { throw "Missing Phase 6.2 file; nothing copied: $relative" }
  $current = (Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant()
  if ($current -eq $entry.target) { continue }
  if ($entry.allowed -notcontains $current) { throw "Local changes detected; nothing copied: $relative" }
  $changed += $entry
}
if ($changed.Count -eq 0) { Write-Host 'Already at Phase 6.2.1.'; exit 0 }
$backup = Join-Path $root ('phase621-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
foreach ($entry in $changed) {
  $relative = $entry.path.Replace('/', [IO.Path]::DirectorySeparatorChar)
  $dst = Join-Path $root $relative
  $save = Join-Path $backup $relative
  New-Item -ItemType Directory -Path (Split-Path -Parent $save) -Force | Out-Null
  Copy-Item -LiteralPath $dst -Destination $save
}
$applied = @()
try {
  foreach ($entry in $changed) {
    $relative = $entry.path.Replace('/', [IO.Path]::DirectorySeparatorChar)
    $dst = Join-Path $root $relative
    $src = Join-Path (Join-Path $PSScriptRoot 'files') $relative
    $applied += $entry
    Copy-Item -LiteralPath $src -Destination $dst -Force
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLowerInvariant() -ne $entry.target) { throw "Copy verification failed: $relative" }
  }
} catch {
  foreach ($entry in $applied) {
    $relative = $entry.path.Replace('/', [IO.Path]::DirectorySeparatorChar)
    Copy-Item -LiteralPath (Join-Path $backup $relative) -Destination (Join-Path $root $relative) -Force
  }
  throw
}
Write-Host "Applied $($changed.Count) Phase 6.2.1 files. Backup: $backup"
Write-Host 'Stop old website before running mvn clean -DskipTests package.'
