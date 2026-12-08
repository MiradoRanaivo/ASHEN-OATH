// Phaser 3 Configuration & Scene Integration — The Blighted Forest (exploration)
export const gameConfig = {
  type: Phaser.AUTO,
  width: 640,
  height: 360,
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  physics: { default: 'arcade', arcade: { gravity: { y: 980 } } }
};

export class AshenOathLevelScene extends Phaser.Scene {
  preload() {
    this.load.image('world_02_blighted_forest_bg_far', 'assets/worlds/world_02_blighted_forest/backgrounds/layer_1_far.png');
    this.load.image('world_02_blighted_forest_bg_mid', 'assets/worlds/world_02_blighted_forest/backgrounds/layer_2_middle.png');
    this.load.image('world_02_blighted_forest_bg_near', 'assets/worlds/world_02_blighted_forest/backgrounds/layer_3_near.png');
    this.load.image('world_02_blighted_forest_tiles', 'assets/worlds/world_02_blighted_forest/tilesets/terrain_tileset_32x32.png');
    this.load.tilemapTiledJSON('world_02_blighted_forest_exploration_map', 'assets/worlds/world_02_blighted_forest/metadata/exploration_map.json');
  }

  create() {
    // 1. Parallax Layers (Far -> Middle -> Near)
    this.bgFar = this.add.tileSprite(0, 0, 640, 360, 'world_02_blighted_forest_bg_far')
      .setOrigin(0, 0).setScrollFactor(0.12);
    this.bgMid = this.add.tileSprite(0, 0, 640, 360, 'world_02_blighted_forest_bg_mid')
      .setOrigin(0, 0).setScrollFactor(0.38);
    this.bgNear = this.add.tileSprite(0, 0, 640, 360, 'world_02_blighted_forest_bg_near')
      .setOrigin(0, 0).setScrollFactor(0.72);

    // 2. Tiled Map & Separated Collision Layers
    const map = this.make.tilemap({ key: 'world_02_blighted_forest_exploration_map' });
    const tileset = map.addTilesetImage('world_02_blighted_forest_tileset', 'world_02_blighted_forest_tiles');

    map.createLayer('Background_Props', tileset, 0, 0);
    const groundLayer = map.createLayer('Ground', tileset, 0, 0);
    const platformLayer = map.createLayer('Platforms', tileset, 0, 0);
    const hazardLayer = map.createLayer('Hazards', tileset, 0, 0);

    groundLayer.setCollisionByProperty({ collides: true });
    platformLayer.setCollisionByProperty({ oneWay: true });
    hazardLayer.setCollisionByProperty({ hazard: true });
  }
}