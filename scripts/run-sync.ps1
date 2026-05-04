param(
  [int]$Limit = 10,
  [switch]$NoAppendNew
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Resolve-Path (Join-Path $ScriptDir "..")
$LogDir = Join-Path $RepoRoot "data\raw\instagram\logs"
$LogFile = Join-Path $LogDir "sync.log"

New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
Set-Location $RepoRoot

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
"[$timestamp] sync start" | Add-Content -LiteralPath $LogFile -Encoding UTF8

$SyncArgs = @(".\src\sync-all.js", "--limit", $Limit, "--write-csv")
if (-not $NoAppendNew) {
  $SyncArgs += "--append-new"
}

$output = node $SyncArgs 2>&1
$exitCode = $LASTEXITCODE

$output | ForEach-Object {
  Write-Output $_
  $_ | Add-Content -LiteralPath $LogFile -Encoding UTF8
}

$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
"[$timestamp] sync exit $exitCode" | Add-Content -LiteralPath $LogFile -Encoding UTF8
exit $exitCode
