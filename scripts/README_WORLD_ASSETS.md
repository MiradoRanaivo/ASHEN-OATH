# Installer les ressources ASHEN OATH

Les scènes chargent les ressources depuis `client/public/assets`.

1. Clone la branche `feature/worlds-1-5-with-bosses`.
2. Place les deux archives à la racine du dépôt :
   - `ASHEN_OATH_WORLD_ASSETS.zip`
   - `ASHEN_OATH_BOSS_ASSETS.zip`
3. Depuis la racine du dépôt, lance PowerShell :

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-world-assets.ps1 -WorldZip ".\ASHEN_OATH_WORLD_ASSETS(1).zip" -BossZip ".\ASHEN_OATH_BOSS_ASSETS(1).zip"
```

Si les archives n'ont pas le suffixe `(1)`, remplace les deux noms par leurs vrais noms.
Le script copie les cinq mondes dans `client/public/assets/worlds` et les cinq boss dans `client/public/assets/bosses`.

Ensuite :

```powershell
cd client
npm install
npm run dev
```

Le jeu démarre directement sur **The Sunken Depths (Monde 3)** et utilise **BOSS_03 — The Fallen Warden**.
