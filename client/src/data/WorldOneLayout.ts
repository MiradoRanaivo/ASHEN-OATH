/**
 * Géométrie du premier labyrinthe : The Forsaken Kingdom.
 * Les plateformes sont des corniches issues de la structure du lieu :
 * elles ont une largeur, une hauteur de support et une fonction de parcours.
 * Les coordonnées sont exprimées en pixels Phaser et alignées sur 16 px.
 */
export const WORLD_ONE_LAYOUT = {
  rooms: {
    gate: { id: 'w1-gate', left: 0, right: 420, label: 'Porte des Cendres' },
    courtyard: { id: 'w1-courtyard', left: 420, right: 980, label: 'Cour du Royaume Mort' },
    catacombs: { id: 'w1-catacombs', left: 980, right: 1360, label: 'Catacombes Royales' },
    bastion: { id: 'w1-bastion', left: 1360, right: 2000, label: 'Bastion Effondré' },
    chapel: { id: 'w1-hidden-chapel', left: 744, right: 904, top: 76, bottom: 112, label: 'Chapelle Scellée' },
  },
  /** Corniches d'une montée brisée vers la chapelle, pas une rangée de dalles. */
  branchPlatforms: [
    { x: 608, surface: 210, width: 112, supportHeight: 32 },
    { x: 704, surface: 178, width: 112, supportHeight: 48 },
    { x: 816, surface: 146, width: 128, supportHeight: 32 },
    { x: 912, surface: 178, width: 96, supportHeight: 48 },
  ],
  landmarks: {
    chapelCenterX: 800,
    chapelFloorY: 116,
    shortcutLiftX: 1040,
    shortcutLiftSurfaceY: 190,
  },
} as const;
