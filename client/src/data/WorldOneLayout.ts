/**
 * Géométrie de référence du labyrinthe pilote : The Forsaken Kingdom.
 * Les coordonnées sont exprimées dans l'espace monde Phaser (pixels).
 * Les plateformes sont des surfaces de gameplay, pas des éléments décoratifs.
 */
export const WORLD_ONE_LAYOUT = {
  rooms: {
    gate: { id: 'w1-gate', left: 0, right: 420, label: 'Porte des Cendres' },
    courtyard: { id: 'w1-courtyard', left: 420, right: 980, label: 'Cour du Royaume Mort' },
    catacombs: { id: 'w1-catacombs', left: 980, right: 1360, label: 'Catacombes Royales' },
    bastion: { id: 'w1-bastion', left: 1360, right: 2000, label: 'Bastion Effondré' },
    chapel: { id: 'w1-hidden-chapel', left: 744, right: 904, top: 76, bottom: 112, label: 'Chapelle Scellée' },
  },
  branchPlatforms: [
    { x: 600, surface: 184, width: 80 },
    { x: 700, surface: 150, width: 80 },
    { x: 800, surface: 116, width: 96 },
    { x: 900, surface: 150, width: 80 },
  ],
  landmarks: {
    chapelCenterX: 800,
    chapelFloorY: 116,
    shortcutLiftX: 1040,
    shortcutLiftSurfaceY: 190,
  },
} as const;
