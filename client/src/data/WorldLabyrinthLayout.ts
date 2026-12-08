import type { WorldId } from './WorldNetwork';

export type WorldMapSegment = 'exploration' | 'combat' | 'transition' | 'boss-arena';

export interface LabyrinthRoomPlacement {
  readonly id: string;
  readonly segment: WorldMapSegment;
  /** Rectangle local à la carte Tiled du segment, en pixels. */
  readonly bounds: readonly [x: number, y: number, width: number, height: number];
  readonly verticalRoute?: 'upper' | 'lower' | 'secret';
}

export interface WorldLabyrinthDefinition {
  readonly id: WorldId;
  readonly directory: string;
  readonly displayName: string;
  readonly segments: readonly {
    readonly id: WorldMapSegment;
    readonly mapFile: string;
    readonly width: number;
    readonly height: number;
  }[];
  readonly rooms: readonly LabyrinthRoomPlacement[];
  readonly bossRoomId: string;
  readonly bossSpawn: { readonly x: number; readonly y: number };
}

const mapSegment = (id: WorldMapSegment, mapFile: string, width: number): WorldLabyrinthDefinition['segments'][number] => ({
  id,
  mapFile,
  width,
  height: 896,
});

/**
 * Géométrie de référence des 30 salles. Les cartes Tiled fournies sont des
 * morceaux de terrain (exploration, combat, transition, arène) ; leur
 * assemblage physique suit les passages de WorldNetwork.ts, pas un couloir
 * linéaire. Les branches hautes/basses et les salles secrètes restent des
 * sorties distinctes du réseau.
 */
export const WORLD_LABYRINTH: readonly WorldLabyrinthDefinition[] = [
  {
    id: 'forsaken-kingdom',
    directory: 'world_01_forsaken_kingdom',
    displayName: 'The Forsaken Kingdom',
    segments: [
      mapSegment('exploration', 'exploration_map.json', 2816),
      mapSegment('combat', 'combat_map.json', 2816),
      mapSegment('boss-arena', 'boss_arena_map.json', 2304),
      mapSegment('transition', 'transition_map.json', 2816),
    ],
    rooms: [
      { id: 'w1-gate', segment: 'exploration', bounds: [0, 0, 840, 896] },
      { id: 'w1-courtyard', segment: 'exploration', bounds: [840, 0, 1120, 896] },
      { id: 'w1-hidden-chapel', segment: 'exploration', bounds: [1488, 96, 360, 480], verticalRoute: 'secret' },
      { id: 'w1-catacombs', segment: 'combat', bounds: [0, 224, 1560, 672], verticalRoute: 'lower' },
      { id: 'w1-bastion', segment: 'boss-arena', bounds: [0, 0, 2304, 896] },
      { id: 'w1-altar', segment: 'transition', bounds: [1920, 0, 896, 896] },
    ],
    bossRoomId: 'w1-bastion',
    bossSpawn: { x: 1600, y: 640 },
  },
  {
    id: 'blighted-forest',
    directory: 'world_02_blighted_forest',
    displayName: 'The Blighted Forest',
    segments: [
      mapSegment('exploration', 'exploration_map.json', 2816),
      mapSegment('combat', 'combat_map.json', 2816),
      mapSegment('transition', 'transition_map.json', 2816),
      mapSegment('boss-arena', 'boss_arena_map.json', 2304),
    ],
    rooms: [
      { id: 'w2-roots-entry', segment: 'exploration', bounds: [0, 0, 720, 896] },
      { id: 'w2-heart', segment: 'exploration', bounds: [720, 0, 2096, 896] },
      { id: 'w2-canopy', segment: 'combat', bounds: [0, 0, 2816, 416], verticalRoute: 'upper' },
      { id: 'w2-underroots', segment: 'combat', bounds: [0, 448, 2816, 448], verticalRoute: 'lower' },
      { id: 'w2-elder-tree', segment: 'transition', bounds: [896, 0, 960, 448], verticalRoute: 'secret' },
      { id: 'w2-hollow', segment: 'boss-arena', bounds: [0, 0, 2304, 896] },
      { id: 'w2-altar', segment: 'transition', bounds: [1920, 0, 896, 896] },
    ],
    bossRoomId: 'w2-hollow',
    bossSpawn: { x: 1600, y: 640 },
  },
  {
    id: 'sunken-depths',
    directory: 'world_03_sunken_depths',
    displayName: 'The Sunken Depths',
    segments: [
      mapSegment('exploration', 'exploration_map.json', 2816),
      mapSegment('combat', 'combat_map.json', 2816),
      mapSegment('transition', 'transition_map.json', 2816),
      mapSegment('boss-arena', 'boss_arena_map.json', 2304),
    ],
    rooms: [
      { id: 'w3-shallows', segment: 'exploration', bounds: [0, 0, 896, 896] },
      { id: 'w3-necropolis', segment: 'exploration', bounds: [896, 0, 1920, 896] },
      { id: 'w3-drowned-library', segment: 'combat', bounds: [1408, 0, 1408, 448], verticalRoute: 'secret' },
      { id: 'w3-abyss-shaft', segment: 'transition', bounds: [0, 0, 1280, 896], verticalRoute: 'lower' },
      { id: 'w3-warden', segment: 'boss-arena', bounds: [0, 0, 2304, 896] },
      { id: 'w3-altar', segment: 'transition', bounds: [1920, 0, 896, 896] },
    ],
    bossRoomId: 'w3-warden',
    bossSpawn: { x: 1600, y: 640 },
  },
  {
    id: 'fallen-cathedral',
    directory: 'world_04_fallen_cathedral',
    displayName: 'The Fallen Cathedral',
    segments: [
      mapSegment('exploration', 'exploration_map.json', 2816),
      mapSegment('combat', 'combat_map.json', 2816),
      mapSegment('transition', 'transition_map.json', 2816),
      mapSegment('boss-arena', 'boss_arena_map.json', 2304),
    ],
    rooms: [
      { id: 'w4-undercroft', segment: 'exploration', bounds: [0, 0, 896, 896] },
      { id: 'w4-nave', segment: 'exploration', bounds: [896, 0, 1920, 896] },
      { id: 'w4-bell-tower', segment: 'combat', bounds: [896, 0, 1920, 448], verticalRoute: 'upper' },
      { id: 'w4-ossuary', segment: 'transition', bounds: [896, 0, 960, 448], verticalRoute: 'secret' },
      { id: 'w4-devourer', segment: 'boss-arena', bounds: [0, 0, 2304, 896] },
      { id: 'w4-altar', segment: 'transition', bounds: [1920, 0, 896, 896] },
    ],
    bossRoomId: 'w4-devourer',
    bossSpawn: { x: 1600, y: 640 },
  },
  {
    id: 'end-of-ashes',
    directory: 'world_05_end_of_ashes',
    displayName: 'The End of Ashes',
    segments: [
      mapSegment('exploration', 'exploration_map.json', 2816),
      mapSegment('combat', 'combat_map.json', 2816),
      mapSegment('transition', 'transition_map.json', 2816),
      mapSegment('boss-arena', 'boss_arena_map.json', 2304),
    ],
    rooms: [
      { id: 'w5-threshold', segment: 'exploration', bounds: [0, 0, 896, 896] },
      { id: 'w5-fracture', segment: 'exploration', bounds: [896, 0, 1920, 896] },
      { id: 'w5-ashes-garden', segment: 'combat', bounds: [1152, 0, 1280, 448], verticalRoute: 'secret' },
      { id: 'w5-throne', segment: 'boss-arena', bounds: [0, 0, 2304, 896] },
      { id: 'w5-altar', segment: 'transition', bounds: [1920, 0, 896, 896] },
    ],
    bossRoomId: 'w5-throne',
    bossSpawn: { x: 1600, y: 640 },
  },
] as const;

export const WORLD_SEGMENT_ORIGIN_X: Readonly<Record<WorldMapSegment, number>> = {
  exploration: 0,
  combat: 2816,
  'boss-arena': 5632,
  transition: 7936,
};

export const getWorldLabyrinth = (world: WorldId): WorldLabyrinthDefinition =>
  WORLD_LABYRINTH.find((entry) => entry.id === world)!;
