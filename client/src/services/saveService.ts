import { CHECKPOINTS, DEFAULT_CHECKPOINT } from '../data/Checkpoints';

export interface GameSave {
  readonly version: 1;
  readonly checkpointId: string;
  readonly activatedCheckpointIds: readonly string[];
}

export type SaveMode = 'server' | 'local';

const SAVE_KEY = 'ashen-oath.save.v1';
const API_URL = '/api/saves/local-player';
let currentSave: GameSave = {
  version: 1,
  checkpointId: DEFAULT_CHECKPOINT.id,
  activatedCheckpointIds: [DEFAULT_CHECKPOINT.id],
};
let saveMode: SaveMode = 'local';

function isGameSave(value: unknown): value is GameSave {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  const validIds = new Set(CHECKPOINTS.map(({ id }) => id));
  return candidate.version === 1
    && typeof candidate.checkpointId === 'string'
    && validIds.has(candidate.checkpointId)
    && Array.isArray(candidate.activatedCheckpointIds)
    && candidate.activatedCheckpointIds.every(
      (id: unknown) => typeof id === 'string' && validIds.has(id),
    );
}

function readLocalSave(): GameSave | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isGameSave(parsed)) return parsed;
    console.error('La sauvegarde locale ASHEN OATH est invalide.');
  } catch (error) {
    console.error('Impossible de lire la sauvegarde locale ASHEN OATH.', error);
  }
  return null;
}

function writeLocalSave(save: GameSave): void {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function getCurrentSave(): GameSave {
  return currentSave;
}

export function getSaveMode(): SaveMode {
  return saveMode;
}

export async function initializeSaveService(): Promise<void> {
  const localSave = readLocalSave();
  currentSave = localSave ?? currentSave;

  try {
    const response = await fetch(API_URL, { signal: AbortSignal.timeout(1500) });
    if (response.status === 404) {
      if (localSave) {
        const syncResponse = await fetch(API_URL, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localSave),
          signal: AbortSignal.timeout(1500),
        });
        if (!syncResponse.ok) throw new Error(`Synchronisation impossible (${syncResponse.status}).`);
      }
      saveMode = 'server';
      return;
    }
    if (!response.ok) throw new Error(`Chargement impossible (${response.status}).`);

    const remoteSave: unknown = await response.json();
    if (!isGameSave(remoteSave)) throw new Error('La sauvegarde distante est invalide.');
    currentSave = remoteSave;
    saveMode = 'server';
    writeLocalSave(remoteSave);
  } catch (error) {
    console.warn('API de sauvegarde indisponible : utilisation de la sauvegarde locale.', error);
    saveMode = 'local';
  }
}

export async function persistSave(save: GameSave): Promise<SaveMode> {
  if (!isGameSave(save)) throw new Error('Refus d’enregistrer une sauvegarde invalide.');

  currentSave = save;
  writeLocalSave(save);
  try {
    const response = await fetch(API_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(save),
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error(`Échec de la sauvegarde serveur (${response.status}).`);
    saveMode = 'server';
  } catch (error) {
    console.warn('Sauvegarde serveur impossible ; progression conservée localement.', error);
    saveMode = 'local';
  }
  return saveMode;
}
