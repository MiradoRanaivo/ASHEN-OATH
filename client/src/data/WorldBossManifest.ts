import type { WorldId } from './WorldNetwork';

export interface WorldBossDefinition {
  readonly world: WorldId;
  readonly roomId: string;
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly assetDirectory: string;
  readonly frameSize: 256 | 384;
  readonly spawn: { readonly x: number; readonly y: number };
  readonly arena: { readonly width: number; readonly height: number };
}

/**
 * Les cinq boss sont associés à leurs propres spritesheets livrées dans
 * ASHEN_OATH_BOSS_ASSETS.zip. Les dimensions sont lues dans les metadata.json.
 */
export const WORLD_BOSSES: readonly WorldBossDefinition[] = [
  {
    world: 'forsaken-kingdom',
    roomId: 'w1-bastion',
    id: 'BOSS_01_THE_ASHEN_COLOSSUS',
    name: 'The Ashen Colossus',
    title: 'Bastion Effondré du Roi Cendré',
    assetDirectory: 'assets/bosses/BOSS_01',
    frameSize: 256,
    spawn: { x: 800, y: 320 },
    arena: { width: 1152, height: 448 },
  },
  {
    world: 'blighted-forest',
    roomId: 'w2-hollow',
    id: 'BOSS_02_THE_HOLLOW_ABOMINATION',
    name: 'The Hollow Abomination',
    title: 'Clairière de l’Arbre-Cœur Putréfié',
    assetDirectory: 'assets/bosses/BOSS_02',
    frameSize: 256,
    spawn: { x: 800, y: 320 },
    arena: { width: 1152, height: 448 },
  },
  {
    world: 'sunken-depths',
    roomId: 'w3-warden',
    id: 'BOSS_03_THE_FALLEN_WARDEN',
    name: 'The Fallen Warden',
    title: 'Geôle Royale du Puits Souterrain',
    assetDirectory: 'assets/bosses/BOSS_03',
    frameSize: 256,
    spawn: { x: 800, y: 320 },
    arena: { width: 1152, height: 448 },
  },
  {
    world: 'fallen-cathedral',
    roomId: 'w4-devourer',
    id: 'BOSS_04_THE_ABYSSAL_DEVOURER',
    name: 'The Abyssal Devourer',
    title: 'Maître-Autel Profané de la Nef',
    assetDirectory: 'assets/bosses/BOSS_04',
    frameSize: 256,
    spawn: { x: 800, y: 320 },
    arena: { width: 1152, height: 448 },
  },
  {
    world: 'end-of-ashes',
    roomId: 'w5-throne',
    id: 'BOSS_05_THE_LAST_JUDGMENT',
    name: 'The Last Judgment',
    title: 'Sanctuaire Brisé du Dernier Jugement',
    assetDirectory: 'assets/bosses/BOSS_05',
    frameSize: 384,
    spawn: { x: 800, y: 320 },
    arena: { width: 1152, height: 448 },
  },
] as const;

export const BOSS_ANIMATION_FILES = [
  'idle',
  'movement',
  'attack_01',
  'attack_02',
  'special_attack',
  'damage',
  'death',
] as const;