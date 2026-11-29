param(
  [string]$WorldArchive = "ASHEN_OATH_WORLD_ASSETS.zip",
  [string]$BossArchive = "ASHEN_OATH_BOSS_ASSETS.zip"
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$ClientAssets = Join-Path $RepoRoot "client/public/assets"
$TempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ashen-oath-assets-" + [guid]::NewGuid().ToString("N"))
$WorldTemp = Join-Path $TempRoot "world"
$BossTemp = Join-Path $TempRoot "boss"

function Resolve-Archive([string]$Value) {
  if ([System.IO.Path]::IsPathRooted($Value)) { return $Value }
  return Join-Path $RepoRoot $Value
}

$WorldArchivePath = Resolve-Archive $WorldArchive
$BossArchivePath = Resolve-Archive $BossArchive

try {
  foreach ($archive in @($WorldArchivePath, $BossArchivePath)) {
    if (-not (Test-Path -LiteralPath $archive -PathType Leaf)) {
      throw "Archive introuvable : $archive"
    }
  }

  New-Item -ItemType Directory -Path $WorldTemp, $BossTemp -Force | Out-Null
  Expand-Archive -LiteralPath $WorldArchivePath -DestinationPath $WorldTemp -Force
  Expand-Archive -LiteralPath $BossArchivePath -DestinationPath $BossTemp -Force

  $WorldSource = Join-Path $WorldTemp "assets/worlds"
  $BossSource = Join-Path $BossTemp "ASHEN_OATH_BOSS_ASSETS"
  if (-not (Test-Path $WorldSource -PathType Container)) { throw "Le ZIP des mondes ne contient pas assets/worlds." }
  if (-not (Test-Path $BossSource -PathType Container)) { throw "Le ZIP des boss ne contient pas ASHEN_OATH_BOSS_ASSETS." }

  New-Item -ItemType Directory -Path $ClientAssets -Force | Out-Null
  $WorldDestination = Join-Path $ClientAssets "worlds"
  $BossDestination = Join-Path $ClientAssets "bosses"
  if (Test-Path $WorldDestination) { Remove-Item $WorldDestination -Recurse -Force }
  if (Test-Path $BossDestination) { Remove-Item $BossDestination -Recurse -Force }
  Copy-Item -LiteralPath $WorldSource -Destination $WorldDestination -Recurse
  Copy-Item -LiteralPath $BossSource -Destination $BossDestination -Recurse

  # Phaser/Tiled doit recevoir les métadonnées du tileset dans le JSON de carte.
  # Les cartes livrées référencent un TSX externe : on l'intègre sans toucher aux GID.
  $WorldFolders = Get-ChildItem -LiteralPath $WorldDestination -Directory | Sort-Object Name
  if ($WorldFolders.Count -ne 5) { throw "Cinq dossiers de monde attendus, trouvés : $($WorldFolders.Count)." }

  foreach ($world in $WorldFolders) {
    $tilesetPath = Join-Path $world.FullName "tilesets/terrain_tileset.tsx.json"
    if (-not (Test-Path $tilesetPath)) { throw "Tileset absent : $tilesetPath" }
    $tileset = Get-Content -LiteralPath $tilesetPath -Raw | ConvertFrom-Json
    $tileset | Add-Member -NotePropertyName firstgid -NotePropertyValue 1 -Force

    $metadata = Join-Path $world.FullName "metadata"
    foreach ($mapName in @("exploration_map.json", "combat_map.json", "transition_map.json", "boss_arena_map.json")) {
      $mapPath = Join-Path $metadata $mapName
      if (-not (Test-Path $mapPath)) { throw "Carte absente : $mapPath" }
      $map = Get-Content -LiteralPath $mapPath -Raw | ConvertFrom-Json
      $map.tilesets = @($tileset)
      $json = $map | ConvertTo-Json -Depth 100
      [System.IO.File]::WriteAllText($mapPath, $json, [System.Text.UTF8Encoding]::new($false))
    }
  }

  # Vérifie les cinq boss et les sept spritesheets attendues par boss.
  for ($i = 1; $i -le 5; $i++) {
    $bossDir = Join-Path $BossDestination ("BOSS_{0:D2}" -f $i)
    $manifest = Join-Path $bossDir "metadata.json"
    if (-not (Test-Path $manifest)) { throw "Métadonnées du boss $i absentes." }
    $data = Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
    foreach ($clip in @("idle", "movement", "attack_01", "attack_02", "special_attack", "damage", "death")) {
      $file = Join-Path $bossDir $data.spriteSheets.$clip.file
      if (-not (Test-Path $file)) { throw "Animation $clip absente pour $($data.name)." }
    }
  }

  Write-Host "Import terminé : 5 mondes, leurs cartes Tiled et 5 boss vérifiés." -ForegroundColor Green
  Write-Host "Assets installés dans client/public/assets/worlds et client/public/assets/bosses."
}
finally {
  if (Test-Path $TempRoot) { Remove-Item $TempRoot -Recurse -Force }
}