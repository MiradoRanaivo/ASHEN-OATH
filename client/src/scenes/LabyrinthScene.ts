import Phaser from 'phaser';
import { PHYSICS, VIEW } from '../config/GameConfig';
import { Player } from '../entities/Player';
import { Hud } from '../ui/Hud';
import { PauseMenu } from '../ui/PauseMenu';
import { WORLD_ART_PROFILES, WORLD_ART_ORDER } from '../data/WorldArtProfiles';
import { WORLD_LABYRINTH } from '../data/WorldLabyrinthLayout';
import {
  createGameSnapshot,
  loadLocalGameSnapshot,
  loadRemoteGameSnapshot,
  saveGameSnapshot,
  type GameSnapshot,
} from '../data/GameSaveStore';

const SEGMENT_WIDTH = 2816;
const BOSS_WIDTH = 2304;
const WORLD_WIDTH = SEGMENT_WIDTH * 3 + BOSS_WIDTH;
const SPAWN = { x: 160, y: 620 };

interface Checkpoint {
  id: string;
  x: number;
  y: number;
  visual: Phaser.GameObjects.Container;
}

export class LabyrinthScene extends Phaser.Scene {
  private player!: Player;
  private hud!: Hud;
  private pauseMenu!: PauseMenu;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyAltLeft!: Phaser.Input.Keyboard.Key;
  private keyJumpZ!: Phaser.Input.Keyboard.Key;
  private keyLight!: Phaser.Input.Keyboard.Key;
  private keyHeavy!: Phaser.Input.Keyboard.Key;
  private keyDodge!: Phaser.Input.Keyboard.Key;
  private keyParry!: Phaser.Input.Keyboard.Key;
  private keyInteract!: Phaser.Input.Keyboard.Key;
  private keyNext!: Phaser.Input.Keyboard.Key;
  private keyPrevious!: Phaser.Input.Keyboard.Key;
  private portalPrompt!: Phaser.GameObjects.Text;
  private portalBack!: Phaser.GameObjects.Container;
  private portalNext!: Phaser.GameObjects.Container;
  private checkpoints: Checkpoint[] = [];
  private activeCheckpoint!: Pick<Checkpoint, 'id' | 'x' | 'y'>;
  private checkpointFeedback = '';
  private checkpointFeedbackUntil = 0;
  private worldIndex = 0;
  private collidingLayers: Phaser.Tilemaps.TilemapLayer[] = [];

  constructor() {
    super('LabyrinthScene');
  }

  create(): void {
    const localSnapshot = loadLocalGameSnapshot();
    this.worldIndex = localSnapshot?.worldIndex
      ?? Math.max(0, Math.min(WORLD_ART_ORDER.length - 1, this.registry.get('labyrinthWorld') ?? 0));
    this.activeCheckpoint = localSnapshot
      ? {
          id: localSnapshot.checkpointId,
          x: localSnapshot.checkpointX,
          y: localSnapshot.checkpointY,
        }
      : this.getCheckpointLocation(0);
    this.registry.set('labyrinthWorld', this.worldIndex);

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, 896);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, 896);
    this.cameras.main.setZoom(0.3);
    this.bindInput();
    this.collidingLayers = [];
    this.createWorld();

    this.player = new Player(this, this.activeCheckpoint.x, this.activeCheckpoint.y);
    this.player.setScale(0.82);
    this.player.setDepth(20);
    for (const layer of this.collidingLayers) {
      this.physics.add.collider(this.player, layer);
    }

    this.hud = new Hud(this);
    this.pauseMenu = new PauseMenu(this);
    this.hud.setRegion(this.currentProfile().name);
    this.createPortals();
    this.createCheckpoints();
    this.createWorldTitle();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(50, 25);
    void this.restoreRemoteSave(localSnapshot);
  }

  update(_time: number, deltaMs: number): void {
    if (this.pauseMenu?.isOpen) return;
    const delta = Math.min(deltaMs, 50);
    this.player.updatePlayer(this.readInput(), delta);
    this.hud.update(this.player.hp, this.player.stamina, this.player.riposteReady);

    if (this.player.y > 920) {
      this.player.respawn(this.activeCheckpoint.x, this.activeCheckpoint.y);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyNext)) {
      this.switchWorld(1);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keyPrevious)) {
      this.switchWorld(-1);
    }
    if (Phaser.Input.Keyboard.JustDown(this.keyInteract)) {
      const nearbyCheckpoint = this.getNearbyCheckpoint();
      if (nearbyCheckpoint) {
        this.activateCheckpoint(nearbyCheckpoint);
      } else {
        const distanceToNext = Phaser.Math.Distance.Between(this.player.x, this.player.y, WORLD_WIDTH - 280, 620);
        const distanceToBack = Phaser.Math.Distance.Between(this.player.x, this.player.y, 280, 620);
        if (distanceToNext < 170) this.switchWorld(1);
        if (distanceToBack < 170) this.switchWorld(-1);
      }
    }

    const distanceToNext = Phaser.Math.Distance.Between(this.player.x, this.player.y, WORLD_WIDTH - 280, 620);
    const distanceToBack = Phaser.Math.Distance.Between(this.player.x, this.player.y, 280, 620);
    const nearbyCheckpoint = this.getNearbyCheckpoint();
    if (this.time.now < this.checkpointFeedbackUntil) {
      this.portalPrompt.setText(this.checkpointFeedback);
    } else if (nearbyCheckpoint) {
      this.portalPrompt.setText(
        nearbyCheckpoint.id === this.activeCheckpoint.id
          ? 'Sanctuaire actif — PV et endurance restaurés'
          : 'Appuyez sur E pour activer le sanctuaire',
      );
    } else if (distanceToNext < 170 && this.worldIndex < WORLD_ART_ORDER.length - 1) {
      this.portalPrompt.setText('Appuyez sur E pour entrer dans le monde suivant');
    } else if (distanceToBack < 170 && this.worldIndex > 0) {
      this.portalPrompt.setText('Appuyez sur E pour retourner au monde précédent');
    } else {
      this.portalPrompt.setText('');
    }
  }

  private currentProfile() {
    const artId = WORLD_ART_ORDER[this.worldIndex];
    return WORLD_ART_PROFILES[artId];
  }

  private bindInput(): void {
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keyLeft = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyRight = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyAltLeft = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keyJumpZ = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keyLight = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyHeavy = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keyDodge = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    this.keyParry = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.keyInteract = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyNext = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.N);
    this.keyPrevious = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.B);
  }

  private readInput(): {
    left: boolean;
    right: boolean;
    jumpPressed: boolean;
    lightPressed: boolean;
    heavyPressed: boolean;
    dodgePressed: boolean;
    parryPressed: boolean;
  } {
    return {
      left: this.cursors.left.isDown || this.keyLeft.isDown || this.keyAltLeft.isDown,
      right: this.cursors.right.isDown || this.keyRight.isDown,
      jumpPressed:
        Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
        Phaser.Input.Keyboard.JustDown(this.keyJumpZ),
      lightPressed: Phaser.Input.Keyboard.JustDown(this.keyLight),
      heavyPressed: Phaser.Input.Keyboard.JustDown(this.keyHeavy),
      dodgePressed: Phaser.Input.Keyboard.JustDown(this.keyDodge),
      parryPressed: Phaser.Input.Keyboard.JustDown(this.keyParry),
    };
  }

  private createWorld(): void {
    const profile = this.currentProfile();
    this.cameras.main.setBackgroundColor(profile.palette.skyTop);

    this.add.rectangle(WORLD_WIDTH / 2, 448, WORLD_WIDTH, 896, profile.palette.skyBottom)
      .setDepth(-30)
      .setScrollFactor(1);
    if (this.worldIndex === 2) {
      this.createSunkenDepthsBackdrop(profile.scrollFactors);
    } else {
      this.createBackdrop(profile.palette);
    }

    const number = this.worldIndex + 1;
    const tileTexture = `labyrinth-tiles-${number}`;
    const worldLayout = WORLD_LABYRINTH[this.worldIndex];
    let originX = 0;

    // L'ordre des segments doit suivre la définition du monde :
    // le monde 3 place la transition avant l'arène du boss, contrairement au monde 1.
    worldLayout.segments.forEach((segment, segmentIndex) => {
      const mapSegment = segment.id === 'boss-arena' ? 'boss' : segment.id;
      const key = `labyrinth-${number}-${mapSegment}`;
      this.embedExternalTileset(key, number);
      const tilemap = this.make.tilemap({ key });
      const name = (tilemap.tilesets[0]?.name ?? `world_${String(number).padStart(2, '0')}_tileset`);
      const tileset = tilemap.addTilesetImage(name, tileTexture);
      if (!tileset) {
        console.warn(`[LabyrinthScene] Tileset introuvable pour ${key} (${tileTexture})`);
        originX += segment.width;
        return;
      }

      const layerNames = tilemap.getTileLayerNames();
      for (const layerName of layerNames) {
        const layer = tilemap.createLayer(layerName, tileset, originX, 0);
        if (!layer) continue;
        layer.setDepth(segmentIndex === 0 ? -10 : -8);

        if (layerName === 'Ground' || layerName === 'Ground_Main') {
          // Respecte les propriétés Tiled : seuls les blocs marqués collides=true
          // deviennent solides. Ne pas écraser ce réglage avec setCollisionByExclusion.
          layer.setCollisionByProperty({ collides: true });
          this.collidingLayers.push(layer);
        } else if (layerName === 'Platforms') {
          // Les plateformes du tileset sont one-way : le joueur atterrit dessus
          // sans être bloqué lorsqu'il les traverse par-dessous ou par le côté.
          layer.forEachTile((tile) => {
            if (tile.index < 0) return;
            const properties = tile.properties as { collides?: boolean; oneWay?: boolean };
            if (!properties.collides) return;
            if (properties.oneWay) {
              tile.setCollision(false, false, true, false);
            } else {
              tile.setCollision(true, true, true, true);
            }
          });
          this.collidingLayers.push(layer);
        }
      }

      originX += segment.width;
    });
  }

  private embedExternalTileset(mapKey: string, worldNumber: number): void {
    const cached = this.cache.tilemap.get(mapKey) as {
      data?: Record<string, unknown>;
      format?: number;
    } | Record<string, unknown> | null;
    if (!cached) return;

    const mapData: Record<string, unknown> = ('data' in cached && cached.data)
      ? cached.data as Record<string, unknown>
      : cached as Record<string, unknown>;
    const tilesets = mapData.tilesets as Array<Record<string, unknown>> | undefined;
    if (!tilesets?.some((tileset) => typeof tileset.source === 'string')) return;

    const externalTileset = this.cache.json.get(`labyrinth-tileset-${worldNumber}`) as Record<string, unknown> | null;
    if (!externalTileset) return;

    mapData.tilesets = tilesets.map((tileset) => ({
      ...externalTileset,
      firstgid: (tileset.firstgid as number | undefined) ?? 1,
    }));
  }

  /**
   * Décor en trois plans pour The Sunken Depths.
   * Les images sont répétées sur toute la zone jouable et défilent à des
   * vitesses différentes pour retrouver la profondeur visuelle des mondes 1 et 2.
   */
  private createSunkenDepthsBackdrop(scrollFactors: typeof WORLD_ART_PROFILES.sunkenDepths.scrollFactors): void {
    const layers = [
      { key: 'sunken-depths-bg-far', factor: scrollFactors.far, depth: -30 },
      { key: 'sunken-depths-bg-middle', factor: scrollFactors.middle, depth: -25 },
      { key: 'sunken-depths-bg-near', factor: scrollFactors.near, depth: -20 },
    ] as const;

    for (const layer of layers) {
      if (!this.textures.exists(layer.key)) {
        console.warn(`[LabyrinthScene] Décor manquant : ${layer.key}`);
        continue;
      }

      const backdrop = this.add.tileSprite(0, 0, WORLD_WIDTH, 896, layer.key)
        .setOrigin(0, 0)
        .setScrollFactor(layer.factor)
        .setDepth(layer.depth);

      // Conserver les dimensions natives du décor : TileSprite répète l'image
      // au lieu de l'étirer sur toute la largeur du monde.
      backdrop.setTileScale(1, 1);
    }
  }

  private createBackdrop(palette: typeof WORLD_ART_PROFILES.forsakenKingdom.palette): void {
    const far = this.add.graphics().setDepth(-20);
    for (let x = -120; x < WORLD_WIDTH + 160; x += 180) {
      const height = 120 + ((x / 180) % 4) * 18;
      far.fillStyle(palette.farSilhouette, 0.9);
      far.fillTriangle(x, 700, x + 90, 700 - height, x + 180, 700);
    }

    const mid = this.add.graphics().setDepth(-15);
    for (let x = 40; x < WORLD_WIDTH; x += 310) {
      mid.fillStyle(palette.midSilhouette, 0.72);
      mid.fillRect(x, 480, 74, 220);
      mid.fillTriangle(x - 25, 480, x + 37, 390, x + 99, 480);
    }
  }

  private createPortals(): void {
    this.portalBack = this.createPortal(280, 620, 'MONDE PRÉCÉDENT', this.worldIndex > 0);
    this.portalNext = this.createPortal(WORLD_WIDTH - 280, 620, 'MONDE SUIVANT', this.worldIndex < WORLD_ART_ORDER.length - 1);
    this.portalPrompt = this.add.text(VIEW.width / 2, VIEW.height - 28, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#d8c8ad',
      backgroundColor: '#0b0a10',
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
  }

  private getCheckpointLocation(
    index: number,
    worldIndex = this.worldIndex,
  ): Pick<Checkpoint, 'id' | 'x' | 'y'> {
    return {
      id: `world-${worldIndex + 1}-checkpoint-${index + 1}`,
      x: index === 0 ? SPAWN.x : index * SEGMENT_WIDTH + SPAWN.x,
      y: SPAWN.y,
    };
  }

  private createCheckpoints(): void {
    this.checkpoints = [0, 1, 2, 3].map((index) => {
      const location = this.getCheckpointLocation(index);
      const graphics = this.add.graphics();
      const active = location.id === this.activeCheckpoint.id;
      graphics.fillStyle(0x30252b, 1);
      graphics.fillPoints([
        { x: -18, y: 0 }, { x: -14, y: -11 }, { x: 14, y: -11 }, { x: 18, y: 0 },
      ], true);
      graphics.lineStyle(3, active ? 0xf2bd65 : 0x8e695b, 0.95);
      graphics.strokeCircle(0, -37, 17);
      graphics.fillStyle(active ? 0xffd98b : 0x9d5847, active ? 0.9 : 0.68);
      graphics.fillCircle(0, -37, 7);
      graphics.lineStyle(2, 0xffe6a8, active ? 0.8 : 0.35);
      graphics.strokeCircle(0, -37, 23);
      const label = this.add.text(0, 7, 'SANCTUAIRE', {
        fontFamily: 'Georgia, serif',
        fontSize: '8px',
        color: active ? '#f5d69c' : '#b29b8d',
      }).setOrigin(0.5);
      const visual = this.add.container(location.x, location.y, [graphics, label]).setDepth(16);
      return { ...location, visual };
    });
  }

  private getNearbyCheckpoint(): Checkpoint | undefined {
    return this.checkpoints
      .map((checkpoint) => ({
        checkpoint,
        distance: Phaser.Math.Distance.Between(this.player.x, this.player.y, checkpoint.x, checkpoint.y),
      }))
      .filter(({ distance }) => distance < 170)
      .sort((left, right) => left.distance - right.distance)[0]?.checkpoint;
  }

  private activateCheckpoint(checkpoint: Checkpoint): void {
    this.activeCheckpoint = { id: checkpoint.id, x: checkpoint.x, y: checkpoint.y };
    this.player.respawn(checkpoint.x, checkpoint.y);
    this.checkpoints.forEach(({ id, visual }) => {
      const active = id === checkpoint.id;
      for (const child of visual.list) {
        if (child instanceof Phaser.GameObjects.Graphics) {
          child.clear();
          child.fillStyle(0x30252b, 1);
          child.fillPoints([
            { x: -18, y: 0 }, { x: -14, y: -11 }, { x: 14, y: -11 }, { x: 18, y: 0 },
          ], true);
          child.lineStyle(3, active ? 0xf2bd65 : 0x8e695b, 0.95);
          child.strokeCircle(0, -37, 17);
          child.fillStyle(active ? 0xffd98b : 0x9d5847, active ? 0.9 : 0.68);
          child.fillCircle(0, -37, 7);
          child.lineStyle(2, 0xffe6a8, active ? 0.8 : 0.35);
          child.strokeCircle(0, -37, 23);
        } else if (child instanceof Phaser.GameObjects.Text) {
          child.setColor(active ? '#f5d69c' : '#b29b8d');
        }
      }
    });

    this.checkpointFeedback = 'Sanctuaire activé — progression sauvegardée';
    this.checkpointFeedbackUntil = this.time.now + 2200;
    void saveGameSnapshot(createGameSnapshot(this.worldIndex, checkpoint.id, checkpoint.x, checkpoint.y))
      .then((savedRemotely) => {
        if (!savedRemotely) {
          this.checkpointFeedback = 'Sauvegarde locale — serveur indisponible';
          this.checkpointFeedbackUntil = this.time.now + 3000;
        }
      });
  }

  private async restoreRemoteSave(localSnapshot: GameSnapshot | null): Promise<void> {
    const remoteSnapshot = await loadRemoteGameSnapshot();
    if (!remoteSnapshot) {
      if (localSnapshot) {
        void saveGameSnapshot(localSnapshot);
      }
      return;
    }

    const localTime = localSnapshot ? Date.parse(localSnapshot.savedAt) : 0;
    const remoteTime = Date.parse(remoteSnapshot.savedAt);
    if (localSnapshot && (!Number.isFinite(remoteTime) || remoteTime <= localTime)) {
      void saveGameSnapshot(localSnapshot);
      return;
    }

    this.activeCheckpoint = {
      id: remoteSnapshot.checkpointId,
      x: remoteSnapshot.checkpointX,
      y: remoteSnapshot.checkpointY,
    };
    this.worldIndex = remoteSnapshot.worldIndex;
    this.registry.set('labyrinthWorld', this.worldIndex);
    saveGameSnapshot(remoteSnapshot);
    this.scene.restart();
  }

  private createPortal(x: number, y: number, label: string, enabled: boolean): Phaser.GameObjects.Container {
    const ring = this.add.graphics();
    ring.lineStyle(8, enabled ? this.currentProfile().palette.surfaceGlow : 0x3a3540, 0.95);
    ring.strokeCircle(0, -20, 42);
    ring.lineStyle(2, enabled ? 0xfef3c7 : 0x777078, 0.9);
    ring.strokeCircle(0, -20, 31);
    ring.fillStyle(enabled ? this.currentProfile().palette.hazardBright : 0x201d24, enabled ? 0.35 : 0.8);
    ring.fillCircle(0, -20, 25);
    const text = this.add.text(0, 38, label, {
      fontFamily: 'Georgia, serif',
      fontSize: '9px',
      color: enabled ? '#f0dfbd' : '#777078',
    }).setOrigin(0.5);
    return this.add.container(x, y, [ring, text]).setDepth(15);
  }

  private createWorldTitle(): void {
    const number = this.worldIndex + 1;
    this.add.text(VIEW.width / 2, 18, `MONDE ${number} — ${this.currentProfile().name}`, {
      fontFamily: 'Georgia, serif',
      fontSize: '13px',
      color: '#d8c8ad',
      backgroundColor: '#0b0a10',
      padding: { x: 10, y: 5 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

    this.add.text(VIEW.width / 2, 43, 'Portails : E / Monde précédent : B / Monde suivant : N', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '8px',
      color: '#9b9388',
      backgroundColor: '#0b0a10',
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
  }

  private switchWorld(direction: number): void {
    const next = this.worldIndex + direction;
    if (next < 0 || next >= WORLD_ART_ORDER.length) return;
    const checkpoint = this.getCheckpointLocation(0, next);
    this.activeCheckpoint = checkpoint;
    this.registry.set('labyrinthWorld', next);
    void saveGameSnapshot(createGameSnapshot(next, checkpoint.id, checkpoint.x, checkpoint.y));
    this.scene.restart();
  }
}
