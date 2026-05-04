param(
  [string]$TaskName = "Instagram Insights Local Sync",
  [int]$IntervalMinutes = 60,
  [int]$Limit = 10
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Resolve-Path (Join-Path $ScriptDir "..")
$RunScript = Join-Path $RepoRoot "scripts\run-sync.ps1"

$Action = New-ScheduledTaskAction `
  -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$RunScript`" -Limit $Limit"

$Trigger = New-ScheduledTaskTrigger `
  -Once `
  -At (Get-Date).AddMinutes(5) `
  -RepetitionInterval (New-TimeSpan -Minutes $IntervalMinutes) `
  -RepetitionDuration (New-TimeSpan -Days 3650)

$Settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $Action `
  -Trigger $Trigger `
  -Settings $Settings `
  -Description "Fetch Instagram insights, append new media rows, and update CSV when 24h/48h/72h windows are due." `
  -Force

Write-Host "Registered task: $TaskName"
Write-Host "Runs every $IntervalMinutes minutes. Script: $RunScript"
