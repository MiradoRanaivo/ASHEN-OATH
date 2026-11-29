/**
 * Carte logique interconnectée d'ASHEN OATH.
 *
 * Les identifiants de salles sont stables : ils pourront être réutilisés par
 * les cartes Tiled, les portes, les autels, la sauvegarde et la carte du joueur.
 * Ce fichier décrit la topologie et les conditions d'accès ; il ne dessine pas
 * les salles et ne remplace pas encore les scènes jouables.
 */

export type WorldId =
  | 'forsaken-kingdom'
  | 'blighted-forest'
  | 'sunken-depths'
  | 'fallen-cathedral'
  | 'end-of-ashes';

export type PassageKind = 'corridor' | 'drop' | 'climb' | 'lift' | 'secret' | 'altar';

export interface WorldRoom {
  readonly id: string;
  readonly world: WorldId;
  readonly name: string;
  readonly role: 'entrance' | 'hub' | 'landmark' | 'boss' | 'altar' | 'frontier' | 'secret';
  /** false = salle de bordure explorable, true = progression majeure verrouillée. */
  readonly critical?: boolean;
}

export interface WorldPassage {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly kind: PassageKind;
  readonly label: string;
  /** Clé de boss requise. Une absence signifie que le passage est libre. */
  readonly requiresBoss?: WorldId;
  /** Activation manuelle de l'autel du monde après la victoire du boss. */
  readonly requiresAltar?: WorldId;
  /** Passage à sens unique (ex. chute). */
  readonly oneWay?: boolean;
  /** Raccourci persistant découvert à l'ouverture. */
  readonly unlockOnUse?: boolean;
}

export interface WorldProgress {
  defeatedBosses: WorldId[];
  activatedAltars: WorldId[];
  discoveredPassages: string[];
  visitedRooms: string[];
}

export const WORLD_ORDER: readonly WorldId[] = [
  'forsaken-kingdom',
  'blighted-forest',
  'sunken-depths',
  'fallen-cathedral',
  'end-of-ashes',
];

export const WORLD_ROOMS: readonly WorldRoom[] = [
  // I — The Forsaken Kingdom
  { id: 'w1-gate', world: 'forsaken-kingdom', name: 'Porte des Cendres', role: 'entrance' },
  { id: 'w1-courtyard', world: 'forsaken-kingdom', name: 'Cour du Royaume Mort', role: 'hub' },
  { id: 'w1-catacombs', world: 'forsaken-kingdom', name: 'Catacombes Royales', role: 'landmark' },
  { id: 'w1-bastion', world: 'forsaken-kingdom', name: 'Bastion Effondré', role: 'boss', critical: true },
  { id: 'w1-altar', world: 'forsaken-kingdom', name: 'Autel des Cendres', role: 'altar' },
  { id: 'w1-hidden-chapel', world: 'forsaken-kingdom', name: 'Chapelle Scellée', role: 'secret' },

  // II — The Blighted Forest
  { id: 'w2-roots-entry', world: 'blighted-forest', name: 'Lisière des Racines', role: 'entrance' },
  { id: 'w2-heart', world: 'blighted-forest', name: 'Carrefour du Cœur Malade', role: 'hub' },
  { id: 'w2-canopy', world: 'blighted-forest', name: 'Sanctuaires Suspendus', role: 'frontier' },
  { id: 'w2-underroots', world: 'blighted-forest', name: 'Gouffre des Racines', role: 'frontier' },
  { id: 'w2-hollow', world: 'blighted-forest', name: 'Nid de l’Abomination', role: 'boss', critical: true },
  { id: 'w2-altar', world: 'blighted-forest', name: 'Autel du Cœur Vert', role: 'altar' },
  { id: 'w2-elder-tree', world: 'blighted-forest', name: 'Arbre des Murmures', role: 'secret' },

  // III — The Sunken Depths
  { id: 'w3-shallows', world: 'sunken-depths', name: 'Rivage Englouti', role: 'entrance' },
  { id: 'w3-necropolis', world: 'sunken-depths', name: 'Nécropole Immergée', role: 'hub' },
  { id: 'w3-abyss-shaft', world: 'sunken-depths', name: 'Puits de la Faille', role: 'frontier' },
  { id: 'w3-warden', world: 'sunken-depths', name: 'Prison du Gardien', role: 'boss', critical: true },
  { id: 'w3-altar', world: 'sunken-depths', name: 'Autel des Marées Noires', role: 'altar' },
  { id: 'w3-drowned-library', world: 'sunken-depths', name: 'Bibliothèque Noyée', role: 'secret' },

  // IV — The Fallen Cathedral
  { id: 'w4-undercroft', world: 'fallen-cathedral', name: 'Crypte des Cloches', role: 'entrance' },
  { id: 'w4-nave', world: 'fallen-cathedral', name: 'Nef Sans Fidèles', role: 'hub' },
  { id: 'w4-bell-tower', world: 'fallen-cathedral', name: 'Tour du Dernier Glas', role: 'frontier' },
  { id: 'w4-devourer', world: 'fallen-cathedral', name: 'Chœur de l’Abîme', role: 'boss', critical: true },
  { id: 'w4-altar', world: 'fallen-cathedral', name: 'Autel du Dernier Glas', role: 'altar' },
  { id: 'w4-ossuary', world: 'fallen-cathedral', name: 'Ossuaire des Saints', role: 'secret' },

  // V — The End of Ashes
  { id: 'w5-threshold', world: 'end-of-ashes', name: 'Seuil du Néant', role: 'entrance' },
  { id: 'w5-fracture', world: 'end-of-ashes', name: 'Faille du Monde', role: 'hub' },
  { id: 'w5-throne', world: 'end-of-ashes', name: 'Trône Fracturé', role: 'boss', critical: true },
  { id: 'w5-altar', world: 'end-of-ashes', name: 'Autel du Dernier Serment', role: 'altar' },
  { id: 'w5-ashes-garden', world: 'end-of-ashes', name: 'Jardin des Cendres', role: 'secret' },
];

/**
 * Liens bidirectionnels par défaut. Les passages naturels permettent de
 * découvrir les frontières de mondes avant leur déblocage principal ;
 * les portes critiques restent soumises aux boss précédents.
 */
export const WORLD_PASSAGES: readonly WorldPassage[] = [
  // Monde 1 : boucle locale, raccourci et autel vers le monde 2.
  { id: 'w1-gate-courtyard', from: 'w1-gate', to: 'w1-courtyard', kind: 'corridor', label: 'Porte du royaume' },
  { id: 'w1-courtyard-catacombs', from: 'w1-courtyard', to: 'w1-catacombs', kind: 'drop', label: 'Descente des catacombes' },
  { id: 'w1-catacombs-bastion', from: 'w1-catacombs', to: 'w1-bastion', kind: 'corridor', label: 'Escalier du bastion' },
  { id: 'w1-courtyard-chapel', from: 'w1-courtyard', to: 'w1-hidden-chapel', kind: 'secret', label: 'Mur fissuré' },
  { id: 'w1-catacombs-courtyard-shortcut', from: 'w1-catacombs', to: 'w1-courtyard', kind: 'lift', label: 'Ascenseur rouillé', unlockOnUse: true },
  { id: 'w1-bastion-altar', from: 'w1-bastion', to: 'w1-altar', kind: 'altar', label: 'Autel des Cendres', requiresBoss: 'forsaken-kingdom' },
  { id: 'w1-altar-w2-entry', from: 'w1-altar', to: 'w2-roots-entry', kind: 'altar', label: 'Passage vers la forêt', requiresBoss: 'forsaken-kingdom', requiresAltar: 'forsaken-kingdom' },

  // Monde 2 : carrefour à embranchements haut / bas / boss.
  { id: 'w2-entry-heart', from: 'w2-roots-entry', to: 'w2-heart', kind: 'corridor', label: 'Sentier des racines' },
  { id: 'w2-heart-canopy', from: 'w2-heart', to: 'w2-canopy', kind: 'climb', label: 'Escalade des branches' },
  { id: 'w2-heart-underroots', from: 'w2-heart', to: 'w2-underroots', kind: 'drop', label: 'Chute dans les racines' },
  { id: 'w2-heart-hollow', from: 'w2-heart', to: 'w2-hollow', kind: 'corridor', label: 'Chemin du nid' },
  { id: 'w2-canopy-elder-tree', from: 'w2-canopy', to: 'w2-elder-tree', kind: 'secret', label: 'Sanctuaire de la cime' },
  { id: 'w2-underroots-heart-shortcut', from: 'w2-underroots', to: 'w2-heart', kind: 'lift', label: 'Racine ascensionnelle', unlockOnUse: true },
  { id: 'w2-hollow-altar', from: 'w2-hollow', to: 'w2-altar', kind: 'altar', label: 'Autel du Cœur Vert', requiresBoss: 'blighted-forest' },
  { id: 'w2-altar-w3-shallows', from: 'w2-altar', to: 'w3-shallows', kind: 'altar', label: 'Descente vers les profondeurs', requiresBoss: 'blighted-forest', requiresAltar: 'blighted-forest' },

  // Frontières explorables : on peut entrer dans les marges des mondes 3 et 4.
  { id: 'w2-underroots-w3-shallows', from: 'w2-underroots', to: 'w3-shallows', kind: 'drop', label: 'Faille sous les racines' },
  { id: 'w2-canopy-w4-undercroft', from: 'w2-canopy', to: 'w4-undercroft', kind: 'secret', label: 'Porte des pèlerins', requiresBoss: 'blighted-forest' },

  // Monde 3 : exploration verticale, avec retour par une galerie noyée.
  { id: 'w3-shallows-necropolis', from: 'w3-shallows', to: 'w3-necropolis', kind: 'corridor', label: 'Galerie submergée' },
  { id: 'w3-necropolis-shaft', from: 'w3-necropolis', to: 'w3-abyss-shaft', kind: 'drop', label: 'Puits abyssal' },
  { id: 'w3-necropolis-warden', from: 'w3-necropolis', to: 'w3-warden', kind: 'corridor', label: 'Prison du Gardien' },
  { id: 'w3-necropolis-library', from: 'w3-necropolis', to: 'w3-drowned-library', kind: 'secret', label: 'Rayonnages noyés' },
  { id: 'w3-shaft-necropolis-shortcut', from: 'w3-abyss-shaft', to: 'w3-necropolis', kind: 'lift', label: 'Treuil de la nécropole', unlockOnUse: true },
  { id: 'w3-warden-altar', from: 'w3-warden', to: 'w3-altar', kind: 'altar', label: 'Autel des Marées Noires', requiresBoss: 'sunken-depths' },
  { id: 'w3-altar-w4-undercroft', from: 'w3-altar', to: 'w4-undercroft', kind: 'altar', label: 'Passage vers la cathédrale', requiresBoss: 'sunken-depths', requiresAltar: 'sunken-depths' },
  { id: 'w3-shaft-w4-undercroft', from: 'w3-abyss-shaft', to: 'w4-undercroft', kind: 'drop', label: 'Conduit sous la cathédrale' },

  // Monde 4 : nef centrale, tour verticale et ossuaire secret.
  { id: 'w4-entry-nave', from: 'w4-undercroft', to: 'w4-nave', kind: 'corridor', label: 'Escalier de la crypte' },
  { id: 'w4-nave-tower', from: 'w4-nave', to: 'w4-bell-tower', kind: 'climb', label: 'Escaliers du clocher' },
  { id: 'w4-nave-devourer', from: 'w4-nave', to: 'w4-devourer', kind: 'corridor', label: 'Chœur interdit' },
  { id: 'w4-nave-ossuary', from: 'w4-nave', to: 'w4-ossuary', kind: 'secret', label: 'Tombeau des saints' },
  { id: 'w4-tower-nave-shortcut', from: 'w4-bell-tower', to: 'w4-nave', kind: 'lift', label: 'Monte-charge du clocher', unlockOnUse: true },
  { id: 'w4-devourer-altar', from: 'w4-devourer', to: 'w4-altar', kind: 'altar', label: 'Autel du Dernier Glas', requiresBoss: 'fallen-cathedral' },
  { id: 'w4-altar-w5-threshold', from: 'w4-altar', to: 'w5-threshold', kind: 'altar', label: 'Passage vers le dernier monde', requiresBoss: 'fallen-cathedral', requiresAltar: 'fallen-cathedral' },

  // Monde 5 : région finale et embranchement secret facultatif.
  { id: 'w5-entry-fracture', from: 'w5-threshold', to: 'w5-fracture', kind: 'corridor', label: 'Faille du monde' },
  { id: 'w5-fracture-throne', from: 'w5-fracture', to: 'w5-throne', kind: 'corridor', label: 'Chemin du Jugement', requiresBoss: 'fallen-cathedral' },
  { id: 'w5-fracture-garden', from: 'w5-fracture', to: 'w5-ashes-garden', kind: 'secret', label: 'Jardin des cendres' },
  { id: 'w5-throne-altar', from: 'w5-throne', to: 'w5-altar', kind: 'altar', label: 'Autel du Dernier Serment', requiresBoss: 'end-of-ashes' },
];

export const createInitialWorldProgress = (): WorldProgress => ({
  defeatedBosses: [],
  activatedAltars: [],
  discoveredPassages: [],
  visitedRooms: ['w1-gate'],
});

export const hasDefeatedBoss = (progress: WorldProgress, world: WorldId): boolean =>
  progress.defeatedBosses.includes(world);

export const canUsePassage = (passage: WorldPassage, progress: WorldProgress): boolean => {
  if (passage.requiresBoss && !hasDefeatedBoss(progress, passage.requiresBoss)) return false;
  if (passage.requiresAltar && !progress.activatedAltars.includes(passage.requiresAltar)) return false;
  return true;
};

/** Renvoie les sorties utilisables depuis une salle, y compris les retours. */
export const getAvailablePassages = (roomId: string, progress: WorldProgress): WorldPassage[] =>
  WORLD_PASSAGES.filter((passage) => {
    const forward = passage.from === roomId;
    const backward = !passage.oneWay && passage.to === roomId;
    if (!forward && !backward) return false;
    if (!canUsePassage(passage, progress)) return false;
    const destination = forward ? passage.to : passage.from;
    return canEnterRoom(destination, progress);
  });

/** Les salles de bordure sont visitables sans vaincre le boss du monde précédent. */
export const canEnterRoom = (roomId: string, progress: WorldProgress): boolean => {
  const room = WORLD_ROOMS.find((candidate) => candidate.id === roomId);
  if (!room) return false;
  if (progress.visitedRooms.includes(roomId)) return true;
  if (room.world === 'forsaken-kingdom') return true;
  const previousWorld = WORLD_ORDER[WORLD_ORDER.indexOf(room.world) - 1];
  if (!previousWorld || !hasDefeatedBoss(progress, previousWorld)) {
    return room.role === 'entrance' || room.role === 'frontier' || room.role === 'hub';
  }
  return true;
};

/** La victoire déverrouille l'autel ; son activation reste une action du joueur. */
export const recordBossVictory = (progress: WorldProgress, world: WorldId): WorldProgress => ({
  ...progress,
  defeatedBosses: progress.defeatedBosses.includes(world)
    ? progress.defeatedBosses
    : [...progress.defeatedBosses, world],
});

export const activateWorldAltar = (progress: WorldProgress, world: WorldId): WorldProgress => {
  if (!hasDefeatedBoss(progress, world)) return progress;
  return {
    ...progress,
    activatedAltars: progress.activatedAltars.includes(world)
      ? progress.activatedAltars
      : [...progress.activatedAltars, world],
  };
};

export const discoverPassage = (progress: WorldProgress, passageId: string): WorldProgress => ({
  ...progress,
  discoveredPassages: progress.discoveredPassages.includes(passageId)
    ? progress.discoveredPassages
    : [...progress.discoveredPassages, passageId],
});

export const visitWorldRoom = (progress: WorldProgress, roomId: string): WorldProgress => ({
  ...progress,
  visitedRooms: progress.visitedRooms.includes(roomId)
    ? progress.visitedRooms
    : [...progress.visitedRooms, roomId],
});
