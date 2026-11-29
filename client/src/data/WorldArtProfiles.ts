/**
 * Direction artistique centralisée d'ASHEN OATH.
 *
 * Les couleurs proviennent des world_manifest.json fournis avec
 * ASHEN_OATH_WORLD_ASSETS.zip. Les profils décrivent une identité visuelle
 * propre à chaque monde ; ils ne chargent pas eux-mêmes les images.
 */

export interface WorldArtProfile {
  readonly id: string;
  readonly name: string;
  readonly bossId: string;
  readonly landmark: string;
  readonly scrollFactors: {
    readonly far: number;
    readonly middle: number;
    readonly near: number;
    readonly gameplay: number;
  };
  readonly palette: {
    readonly outline: number;
    readonly skyTop: number;
    readonly skyBottom: number;
    readonly farSilhouette: number;
    readonly midSilhouette: number;
    readonly nearSilhouette: number;
    readonly stoneDark: number;
    readonly stoneMid: number;
    readonly stoneLight: number;
    readonly stoneHighlight: number;
    readonly earthDark: number;
    readonly earthMid: number;
    readonly surfaceAccent: number;
    readonly surfaceGlow: number;
    readonly hazardDark: number;
    readonly hazardBright: number;
    readonly foliageDark: number;
    readonly foliageLight: number;
  };
  readonly visualMotifs: readonly string[];
}

const hex = (value: string): number => Number.parseInt(value.replace('#', ''), 16);

export const WORLD_ART_PROFILES = {
  forsakenKingdom: {
    id: 'world_01_forsaken_kingdom',
    name: 'The Forsaken Kingdom',
    bossId: 'BOSS_01_THE_ASHEN_COLOSSUS',
    landmark: 'Bastion Effondré du Roi Cendré',
    scrollFactors: { far: 0.15, middle: 0.4, near: 0.7, gameplay: 1 },
    palette: {
      outline: hex('#0A0A0D'), skyTop: hex('#12151E'), skyBottom: hex('#262B36'),
      farSilhouette: hex('#1B1F29'), midSilhouette: hex('#2A2D34'), nearSilhouette: hex('#17181C'),
      stoneDark: hex('#262426'), stoneMid: hex('#433F42'), stoneLight: hex('#6A6568'),
      stoneHighlight: hex('#969092'), earthDark: hex('#231A16'), earthMid: hex('#3C2C24'),
      surfaceAccent: hex('#78716C'), surfaceGlow: hex('#D97706'), hazardDark: hex('#451A03'),
      hazardBright: hex('#EA580C'), foliageDark: hex('#292524'), foliageLight: hex('#57534E'),
    },
    visualMotifs: ['cendres', 'fortifications brisées', 'statues royales mutilées', 'braises', 'bannières déchirées'],
  },
  blightedForest: {
    id: 'world_02_blighted_forest',
    name: 'The Blighted Forest',
    bossId: 'BOSS_02_THE_HOLLOW_ABOMINATION',
    landmark: 'Le Cœur malade des racines',
    scrollFactors: { far: 0.15, middle: 0.4, near: 0.7, gameplay: 1 },
    palette: {
      outline: hex('#060B0A'), skyTop: hex('#091514'), skyBottom: hex('#122926'),
      farSilhouette: hex('#0D1E1D'), midSilhouette: hex('#15312D'), nearSilhouette: hex('#0B1816'),
      stoneDark: hex('#1C191E'), stoneMid: hex('#322936'), stoneLight: hex('#4C3D52'),
      stoneHighlight: hex('#725D7A'), earthDark: hex('#1A130F'), earthMid: hex('#332319'),
      surfaceAccent: hex('#0F766E'), surfaceGlow: hex('#A3E635'), hazardDark: hex('#3B0764'),
      hazardBright: hex('#84CC16'), foliageDark: hex('#064E3B'), foliageLight: hex('#14B8A6'),
    },
    visualMotifs: ['racines monumentales', 'arbres creux', 'spores', 'champignons maladifs', 'lianes pendantes'],
  },
  sunkenDepths: {
    id: 'world_03_sunken_depths',
    name: 'The Sunken Depths',
    bossId: 'BOSS_03_THE_FALLEN_WARDEN',
    landmark: 'La Nécropole engloutie',
    scrollFactors: { far: 0.16, middle: 0.42, near: 0.72, gameplay: 1 },
    palette: {
      outline: hex('#070408'), skyTop: hex('#0C0710'), skyBottom: hex('#260E18'),
      farSilhouette: hex('#160B17'), midSilhouette: hex('#261121'), nearSilhouette: hex('#11070F'),
      stoneDark: hex('#17121A'), stoneMid: hex('#2D2133'), stoneLight: hex('#4B3752'),
      stoneHighlight: hex('#6E5378'), earthDark: hex('#1F0C0A'), earthMid: hex('#3B1510'),
      surfaceAccent: hex('#991B1B'), surfaceGlow: hex('#F97316'), hazardDark: hex('#7F1D1D'),
      hazardBright: hex('#FACC15'), foliageDark: hex('#3B0764'), foliageLight: hex('#9333EA'),
    },
    visualMotifs: ['architecture noyée', 'bassins noirs', 'chaînes immergées', 'lueurs abyssales', 'sédiments'],
  },
  fallenCathedral: {
    id: 'world_04_fallen_cathedral',
    name: 'The Fallen Cathedral',
    bossId: 'BOSS_04_THE_ABYSSAL_DEVOURER',
    landmark: 'La Cathédrale sans cloche',
    scrollFactors: { far: 0.16, middle: 0.42, near: 0.72, gameplay: 1 },
    palette: {
      outline: hex('#05070D'), skyTop: hex('#080C1A'), skyBottom: hex('#161F38'),
      farSilhouette: hex('#0E1529'), midSilhouette: hex('#1A2442'), nearSilhouette: hex('#0A0F1F'),
      stoneDark: hex('#141B2B'), stoneMid: hex('#27334D'), stoneLight: hex('#46587D'),
      stoneHighlight: hex('#748AB8'), earthDark: hex('#1E1418'), earthMid: hex('#381D24'),
      surfaceAccent: hex('#B45309'), surfaceGlow: hex('#FBBF24'), hazardDark: hex('#450A0A'),
      hazardBright: hex('#DC2626'), foliageDark: hex('#1E3A8A'), foliageLight: hex('#CA8A04'),
    },
    visualMotifs: ['arcs-boutants', 'vitraux brisés', 'cloches fendues', 'cierges', 'statues colossales'],
  },
  endOfAshes: {
    id: 'world_05_end_of_ashes',
    name: 'The End of Ashes',
    bossId: 'BOSS_05_THE_LAST_JUDGMENT',
    landmark: 'Sanctuaire Brisé du Dernier Jugement',
    scrollFactors: { far: 0.16, middle: 0.42, near: 0.72, gameplay: 1 },
    palette: {
      outline: hex('#050406'), skyTop: hex('#0A0608'), skyBottom: hex('#2B0B10'),
      farSilhouette: hex('#17080B'), midSilhouette: hex('#260E12'), nearSilhouette: hex('#0D0507'),
      stoneDark: hex('#181416'), stoneMid: hex('#30282B'), stoneLight: hex('#54484C'),
      stoneHighlight: hex('#85757A'), earthDark: hex('#1A0D0E'), earthMid: hex('#361416'),
      surfaceAccent: hex('#CA8A04'), surfaceGlow: hex('#FEF08A'), hazardDark: hex('#7F1D1D'),
      hazardBright: hex('#EF4444'), foliageDark: hex('#450A0A'), foliageLight: hex('#D97706'),
    },
    visualMotifs: ['ciel incandescent', 'cendres lumineuses', 'monolithes', 'failles ardentes', 'trône fracturé'],
  },
} as const satisfies Record<string, WorldArtProfile>;

export type WorldArtId = keyof typeof WORLD_ART_PROFILES;
export const WORLD_ART_ORDER: readonly WorldArtId[] = [
  'forsakenKingdom',
  'blightedForest',
  'sunkenDepths',
  'fallenCathedral',
  'endOfAshes',
];
