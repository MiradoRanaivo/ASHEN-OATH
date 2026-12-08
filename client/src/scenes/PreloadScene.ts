import Phaser from 'phaser';
import { IMAGE_ASSETS, SHEET_ASSETS } from '../data/AssetManifest';
import { registerAnimations } from '../data/Animations';
import { COLORS, VIEW } from '../config/GameConfig';

/**
 * Charge toutes les ressources puis démarre la scène de jeu.
 * Affiche une barre de progression et signale les fichiers manquants.
 */
export class PreloadScene extends Phaser.Scene {
  private readonly missing: string[] = [];
  private status!: Phaser.GameObjects.Text;

  constructor() {
    super('PreloadScene');
  }

  preload(): void {
    const centerX = VIEW.width / 2;
    const centerY = VIEW.height / 2;

    this.add.text(centerX, centerY - 26, 'ASHEN OATH', {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#d8c8ad',
    }).setOrigin(0.5);

    const frame = this.add.graphics();
    frame.fillStyle(COLORS.hudFrame, 1);
    frame.fillRect(centerX - 60, centerY, 120, 4);
    frame.lineStyle(1, 0x59434a, 1);
    frame.strokeRect(centerX - 61, centerY - 1, 122, 6);

    const bar = this.add.graphics();
    this.status = this.add.text(centerX, centerY + 14, 'CHARGEMENT', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '5px',
      color: '#8f8178',
    }).setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      bar.clear();
      bar.fillStyle(0xb87a58, 1);
      bar.fillRect(centerX - 60, centerY, 120 * value, 4);
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      this.missing.push(file.src.split('/').pop() ?? file.key);
    });

    for (const image of IMAGE_ASSETS) {
      this.load.image(image.key, image.path);
    }
    for (const sheet of SHEET_ASSETS) {
      this.load.spritesheet(sheet.key, sheet.path, {
        frameWidth: sheet.frameWidth,
        frameHeight: sheet.frameHeight,
      });
    }

    this.load.atlas(
      'world2-cursed-atlas',
      'assets/world2/atlases/cursed-objects.png',
      'assets/world2/atlases/cursed-objects.json',
    );
    this.load.atlas(
      'world2-undead-atlas',
      'assets/world2/atlases/undead-objects.png',
      'assets/world2/atlases/undead-objects.json',
    );

    this.load.json('world2-animation-config', 'assets/world2/animations/animations.json');
    this.load.json('world2-collision-config', 'assets/world2/collisions.json');

    const worlds = ['world_01_forsaken_kingdom', 'world_02_blighted_forest', 'world_03_sunken_depths', 'world_04_fallen_cathedral', 'world_05_end_of_ashes'];
    worlds.forEach((world, index) => {
      const number = index + 1;
      const base = `assets/worlds/${world}`;
      this.load.image(`labyrinth-tiles-${number}`, `${base}/tilesets/terrain_tileset_32x32.png`);

      // Le monde 3 possède trois véritables couches de décor en parallaxe.
      // Elles sont chargées ici, puis activées uniquement dans ce monde.
      if (number === 3) {
        this.load.image('sunken-depths-bg-far', `${base}/backgrounds/layer_1_far.svg`);
        this.load.image('sunken-depths-bg-middle', `${base}/backgrounds/layer_2_middle.svg`);
        this.load.image('sunken-depths-bg-near', `${base}/backgrounds/layer_3_near.svg`);
      }
      this.load.json(`labyrinth-tileset-${number}`, `${base}/tilesets/terrain_tileset.tsx.json`);
      this.load.tilemapTiledJSON(`labyrinth-${number}-exploration`, `${base}/metadata/exploration_map.json`);
      this.load.tilemapTiledJSON(`labyrinth-${number}-combat`, `${base}/metadata/combat_map.json`);
      this.load.tilemapTiledJSON(`labyrinth-${number}-transition`, `${base}/metadata/transition_map.json`);
      this.load.tilemapTiledJSON(`labyrinth-${number}-boss`, `${base}/boss_arena/boss_arena_map.json`);
    });
  }

  create(): void {
    registerAnimations(this);

    if (this.missing.length > 0) {
      this.status.setText(`RESSOURCES MANQUANTES : ${this.missing.join(', ')}`).setColor('#c96b6b');
      this.time.delayedCall(2800, () => this.scene.start('WorldTwoScene'));
      return;
    }

    this.status.setText('PRÊT');
    // Le prototype principal affiche directement le labyrinthe complet.
    this.scene.start('LabyrinthScene');
  }
}
