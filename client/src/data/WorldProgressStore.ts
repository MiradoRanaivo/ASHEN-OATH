import {
  createInitialWorldProgress,
  WORLD_PASSAGES,
  WORLD_ROOMS,
  type WorldProgress,
} from './WorldNetwork';

const STORAGE_KEY = 'ashen-oath:world-progress:v1';

const roomIds = new Set(WORLD_ROOMS.map((room) => room.id));
const passageIds = new Set(WORLD_PASSAGES.map((passage) => passage.id));
const worldIds = new Set(WORLD_ROOMS.map((room) => room.world));

const keepKnown = (value: unknown, allowed: Set<string>): string[] => {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(
    (entry): entry is string => typeof entry === 'string' && allowed.has(entry),
  ))];
};

/** Valide les données lues du stockage avant de les utiliser dans le jeu. */
const sanitizeProgress = (value: unknown): WorldProgress => {
  if (!value || typeof value !== 'object') return createInitialWorldProgress();
  const candidate = value as Record<string, unknown>;
  const progress: WorldProgress = {
    defeatedBosses: keepKnown(candidate.defeatedBosses, worldIds),
    activatedAltars: keepKnown(candidate.activatedAltars, worldIds),
    discoveredPassages: keepKnown(candidate.discoveredPassages, passageIds),
    visitedRooms: keepKnown(candidate.visitedRooms, roomIds),
  };

  if (!progress.visitedRooms.includes('w1-gate')) {
    progress.visitedRooms.unshift('w1-gate');
  }
  // Un autel ne peut rester activé que si son boss a été vaincu.
  progress.activatedAltars = progress.activatedAltars.filter((world) =>
    progress.defeatedBosses.includes(world as WorldProgress['defeatedBosses'][number]),
  );
  return progress;
};

/** Lecture tolérante : un stockage indisponible ou corrompu ne bloque pas le jeu. */
export const loadWorldProgress = (): WorldProgress => {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw) as unknown) : createInitialWorldProgress();
  } catch {
    return createInitialWorldProgress();
  }
};

/** Sauvegarde les états de progression ; retourne false si le navigateur la refuse. */
export const saveWorldProgress = (progress: WorldProgress): boolean => {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgress(progress)));
    return true;
  } catch {
    return false;
  }
};

/** Réinitialise uniquement la progression des mondes, sans toucher aux autres réglages. */
export const resetWorldProgress = (): WorldProgress => {
  const initial = createInitialWorldProgress();
  saveWorldProgress(initial);
  return initial;
};
