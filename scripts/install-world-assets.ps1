param(
  [string]$WorldZip = (Join-Path (Get-Location) 'ASHEN_OATH_WORLD_ASSETS.zip'),
  [string]$BossZip = (Join-Path (Get-Location) 'ASHEN_OATH_BOSS_ASSETS.zip')
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$clientPublic = Join-Path $root 'client/public'
$temp = Join-Path $env:TEMP ('ashen-oath-assets-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $temp | Out-Null
try {
  if (!(Test-Path $WorldZip)) { throw "Archive monde introuvable : $WorldZip" }
  if (!(Test-Path $BossZip)) { throw "Archive boss introuvable : $BossZip" }
  $worldTemp = Join-Path $temp 'world'
  $bossTemp = Join-Path $temp 'boss'
  Expand-Archive -LiteralPath $WorldZip -DestinationPath $worldTemp
  Expand-Archive -LiteralPath $BossZip -DestinationPath $bossTemp
  $worldSource = Join-Path $worldTemp 'assets/worlds'
  if (!(Test-Path $worldSource)) { throw 'Structure assets/worlds absente de l’archive monde.' }
  $worldTarget = Join-Path $clientPublic 'assets/worlds'
  New-Item -ItemType Directory -Force -Path $worldTarget | Out-Null
  Copy-Item -Path (Join-Path $worldSource '*') -Destination $worldTarget -Recurse -Force

  $bossRoot = Join-Path $bossTemp 'ASHEN_OATH_BOSS_ASSETS'
  if (!(Test-Path $bossRoot)) { throw 'Dossier ASHEN_OATH_BOSS_ASSETS absent de l’archive boss.' }
  $bossTarget = Join-Path $clientPublic 'assets/bosses'
  New-Item -ItemType Directory -Force -Path $bossTarget | Out-Null
  Get-ChildItem -Path $bossRoot -Directory | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $bossTarget $_.Name) -Recurse -Force
  }
  Write-Host 'Assets des 5 mondes et des 5 boss installés dans client/public/assets.' -ForegroundColor Green
}
finally {
  Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}
