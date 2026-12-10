import Phaser from 'phaser';
import { COLORS, DEPTH, VIEW } from '../config/GameConfig';
import { Player, type PlayerInput } from '../entities/Player';
import { FallenWarden } from '../entities/FallenWarden';
import { Hud } from '../ui/Hud';

const WORLD_PATH = 'assets/worlds/world_03_sunken_depths';
const ARENA_X = 44 * 32;
const WORLD_WIDTH = ARENA_X + 36 * 32;
const WORLD_HEIGHT = 14 * 32;
const PLAYER_SPAWN = { x: 80, y: 336 };
const WARDEN_SPAWN = { x: ARENA_X + 800, y: 320 };

export class WorldThreeScene extends Phaser.Scene {
  private player!: Player;
  private boss!: FallenWarden;
  private hud!: Hud;
  private groundLayers: Phaser.Tilemaps.TilemapLayer[] = [];
  private hazardLayers: Phaser.Tilemaps.TilemapLayer[] = [];
  private gate!: Phaser.GameObjects.Rectangle;
  private gateBody!: Phaser.Physics.Arcade.StaticBody;
  private gateClosed = false;
  private respawnPending = false;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyAltLeft!: Phaser.Input.Keyboard.Key;
  private keyJumpZ!: Phaser.Input.Keyboard.Key;
  private keyLight!: Phaser.Input.Keyboard.Key;
  private keyHeavy!: Phaser.Input.Keyboard.Key;
  private keyDodge!: Phaser.Input.Keyboard.Key;
  private keyParry!: Phaser.Input.Keyboard.Key;

  constructor() { super('WorldThreeScene'); }

  preload(): void {
    this.load.image('w3-bg-far', `${WORLD_PATH}/backgrounds/layer_1_far.png`);
    this.load.image('w3-bg-mid', `${WORLD_PATH}/backgrounds/layer_2_middle.png`);
    this.load.image('w3-bg-near', `${WORLD_PATH}/backgrounds/layer_3_near.png`);
    this.load.image('w3-tiles', `${WORLD_PATH}/tilesets/terrain_tileset_32x32.png`);
    this.load.json('w3-tileset-meta', `${WORLD_PATH}/tilesets/terrain_tileset.tsx.json`);
    this.load.json('w3-exploration', `${WORLD_PATH}/metadata/exploration_map.json`);
    this.load.json('w3-arena', `${WORLD_PATH}/boss_arena/boss_arena_map.json`);

    const bossPath = 'assets/bosses/BOSS_03';
    const sheets = [
      ['warden-idle', 'idle.png', 8],
      ['warden-move', 'movement.png', 8],
      ['warden-attack-01', 'attack_01.png', 8],
      ['warden-attack-02', 'attack_02.png', 8],
      ['warden-special', 'special_attack.png', 10],
      ['warden-damage', 'damage.png', 4],
      ['warden-death', 'death.png', 10],
    ] as const;
    for (const [key, file, frames] of sheets) {
      this.load.spritesheet(key, `${bossPath}/${file}`, { frameWidth: 256, frameHeight: 256, endFrame: frames - 1 });
    }
  }

  create(): void {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBackgroundColor(0x0c0710);
    this.createParallax();
    this.createMap('w3-exploration', 0);
    this.createMap('w3-arena', ARENA_X);
    this.createWardenAnimations();

    this.player = new Player(this, PLAYER_SPAWN.x, PLAYER_SPAWN.y);
    for (const layer of this.groundLayers) this.physics.add.collider(this.player, layer);
    for (const layer of this.hazardLayers) {
      this.physics.add.overlap(this.player, layer, () => {
        this.player.takeDamage(8, this.player.x - 1);
      });
    }

    this.boss = new FallenWarden(this, WARDEN_SPAWN.x, WARDEN_SPAWN.y);
    for (const layer of this.groundLayers) this.physics.add.collider(this.boss, layer);
    this.physics.add.collider(this.player, this.boss, undefined, () => !this.player.isDodging);

    this.gate = this.add.rectangle(ARENA_X + 320, 320, 12, 128, 0x2a111b, 0.96)
      .setStrokeStyle(2, 0x9b3b35).setDepth(5).setVisible(false);
    this.physics.add.existing(this.gate, true);
    this.gateBody = this.gate.body as Phaser.Physics.Arcade.StaticBody;
    this.gateBody.enable = false;
    this.physics.add.collider(this.player, this.gate);

    this.hud = new Hud(this, 'THE FALLEN WARDEN');
    this.hud.setRegion('The Sunken Depths');
    this.bindInput();
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setDeadzone(50, 30);
    this.cameras.main.setRoundPixels(true);
    this.events.once('boss-died', () => {
      this.gateBody.enable = false;
      this.gate.setVisible(false);
      this.cameras.main.shake(500, 0.008);
    });
  }

  update(_time: number, deltaMs: number): void {
    const delta = Math.min(deltaMs, 50);
    this.player.updatePlayer(this.readInput(), delta);
    this.boss.updateAI(this.player, delta);

    if (!this.gateClosed && this.player.x >= ARENA_X + 280 && !this.boss.isDead) {
      this.gateClosed = true;
      this.gate.setVisible(true);
      this.gateBody.enable = true;
    }

    const attack = this.player.getAttackBox();
    if (attack && !this.boss.isDead) {
      const body = this.boss.body as Phaser.Physics.Arcade.Body;
      const target = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(attack, target) &&
          this.boss.receiveHit(this.player.attackId, this.player.getAttackDamage(), this.player.x)) {
        this.player.consumeRiposte();
        this.cameras.main.shake(70, 0.003);
      }
    }

    const bossAttack = this.boss.getAttackBox();
    if (bossAttack && !this.player.isDead) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      const target = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
      if (Phaser.Geom.Intersects.RectangleToRectangle(bossAttack, target)) {
        const result = this.player.takeDamage(22, this.boss.x);
        if (result !== 'none') this.boss.markAttackHit();
        if (result === 'hit') this.cameras.main.shake(130, 0.006);
      }
    }

    this.hud.update(
      this.player.hp, this.player.stamina, this.player.riposteReady,
      this.boss.hp, this.boss.maxHp, Math.abs(this.player.x - this.boss.x),
    );
    this.handleDeath();
  }

  private createParallax(): void {
    const layers = [
      ['w3-bg-far', 0.15, -10],
      ['w3-bg-mid', 0.42, -9],
      ['w3-bg-near', 0.75, -8],
    ] as const;
    for (const [key, factor, depth] of layers) {
      this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, key)
        .setOrigin(0).setScrollFactor(factor).setDepth(depth);
    }
    this.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x160914, 0.16)
      .setOrigin(0).setScrollFactor(0).setDepth(-7);
  }

  private createMap(cacheKey: string, offsetX: number): void {
    const data = this.cache.json.get(cacheKey) as any;
    const tilesetData = this.cache.json.get('w3-tileset-meta') as any;
    data.tilesets = [{ firstgid: 1, ...tilesetData }];
    const map = this.make.tilemap({ data, tileWidth: 32, tileHeight: 32 });
    const tileset = map.addTilesetImage(tilesetData.name, 'w3-tiles');
    if (!tileset) throw new Error('Tileset du Monde 3 introuvable.');
    const background = map.createLayer('Background_Props', tileset, offsetX, 0);
    const ground = map.createLayer('Ground', tileset, offsetX, 0);
    const platforms = map.createLayer('Platforms', tileset, offsetX, 0);
    const hazards = map.createLayer('Hazards', tileset, offsetX, 0);
    background?.setDepth(DEPTH.backdrop + 2);
    ground?.setDepth(DEPTH.platform);
    platforms?.setDepth(DEPTH.platform + 1);
    hazards?.setDepth(DEPTH.effect);
    ground?.setCollisionByProperty({ collides: true });
    platforms?.setCollisionByProperty({ oneWay: true });
    hazards?.setCollisionByProperty({ hazard: true });
    if (ground) this.groundLayers.push(ground);
    if (platforms) this.groundLayers.push(platforms);
    if (hazards) this.hazardLayers.push(hazards);
  }

  private createWardenAnimations(): void {
    const defs = [
      ['warden-idle-loop', 'warden-idle', 0, 7, 8, -1],
      ['warden-move-loop', 'warden-move', 0, 7, 9, -1],
      ['warden-attack-01', 'warden-attack-01', 0, 7, 12, 0],
      ['warden-attack-02', 'warden-attack-02', 0, 7, 12, 0],
      ['warden-special', 'warden-special', 0, 9, 11, 0],
      ['warden-damage', 'warden-damage', 0, 3, 12, 0],
      ['warden-death', 'warden-death', 0, 9, 9, 0],
    ] as const;
    for (const [key, texture, start, end, frameRate, repeat] of defs) {
      if (!this.anims.exists(key)) {
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(texture, { start, end }),
          frameRate,
          repeat,
        });
      }
    }
  }

  private readInput(): PlayerInput {
    return {
      left: this.cursors.left.isDown || this.keyLeft.isDown || this.keyAltLeft.isDown,
      right: this.cursors.right.isDown || this.keyRight.isDown,
      jumpPressed: Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
        Phaser.Input.Keyboard.JustDown(this.cursors.space) || Phaser.Input.Keyboard.JustDown(this.keyJumpZ),
      lightPressed: Phaser.Input.Keyboard.JustDown(this.keyLight),
      heavyPressed: Phaser.Input.Keyboard.JustDown(this.keyHeavy),
      dodgePressed: Phaser.Input.Keyboard.JustDown(this.keyDodge),
      parryPressed: Phaser.Input.Keyboard.JustDown(this.keyParry),
    };
  }

  private bindInput(): void {
    const keyboard = this.input.keyboard!;
    this.cursors = keyboard.createCursorKeys();
    this.keyLeft = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyRight = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyAltLeft = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keyJumpZ = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keyLight = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyHeavy = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keyDodge = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    this.keyParry = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
  }

  private handleDeath(): void {
    if (!this.player.isDead || this.respawnPending) return;
    this.respawnPending = true;
    this.time.delayedCall(1800, () => {
      this.player.respawn(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
      this.boss.setPosition(WARDEN_SPAWN.x, WARDEN_SPAWN.y);
      this.boss.hp = this.boss.maxHp;
      this.boss.setActive(true).setVisible(true);
      this.scene.restart();
    });
  }
}
