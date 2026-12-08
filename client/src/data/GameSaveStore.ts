import {
  loadWorldProgress,
  saveWorldProgress,
} from './WorldProgressStore';
import type { WorldProgress } from './WorldNetwork';

const SAVE_KEY = 'ashen-oath:game-save:v1';
const PROFILE_KEY = 'ashen-oath:save-profile:v1';
const API_URL = import.meta.env.VITE_API_URL ?? '/api';

export interface GameSnapshot {
  worldIndex: number;
  checkpointId: string;
  checkpointX: number;
  checkpointY: number;
  progress: WorldProgress;
  savedAt: string;
}

interface SaveProfile {
  id: string;
  token: string;
}

let apiFailureReported = false;

const isValidSnapshot = (value: unknown): value is GameSnapshot => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<GameSnapshot>;
  const checkpointMatch = /^world-([1-5])-checkpoint-([1-4])$/.exec(candidate.checkpointId ?? '');
  return Number.isInteger(candidate.worldIndex)
    && (candidate.worldIndex ?? -1) >= 0
    && (candidate.worldIndex ?? 5) < 5
    && checkpointMatch !== null
    && Number(checkpointMatch[1]) === (candidate.worldIndex ?? -1) + 1
    && Number.isFinite(candidate.checkpointX)
    && (candidate.checkpointX ?? -1) >= 0
    && (candidate.checkpointX ?? 20001) <= 20000
    && Number.isFinite(candidate.checkpointY)
    && (candidate.checkpointY ?? -1) >= 0
    && (candidate.checkpointY ?? 2001) <= 2000
    && typeof candidate.savedAt === 'string'
    && Boolean(candidate.progress && typeof candidate.progress === 'object');
};

const readLocalSnapshot = (): GameSnapshot | null => {
  try {
    const raw = globalThis.localStorage?.getItem(SAVE_KEY);
    if (!raw) return null;
    const snapshot: unknown = JSON.parse(raw);
    return isValidSnapshot(snapshot) ? snapshot : null;
  } catch {
    return null;
  }
};

const getProfile = async (): Promise<SaveProfile> => {
  try {
    const existing = globalThis.localStorage?.getItem(PROFILE_KEY);
    if (existing) {
      const profile: unknown = JSON.parse(existing);
      if (
        profile
        && typeof profile === 'object'
        && typeof (profile as SaveProfile).id === 'string'
        && typeof (profile as SaveProfile).token === 'string'
      ) {
        return profile as SaveProfile;
      }
    }
  } catch {
    // Continue with an ephemeral profile if browser storage is unavailable.
  }

  const response = await fetch(`${API_URL}/players`, { method: 'POST' });
  if (!response.ok) throw new Error(`Création du profil impossible (${response.status}).`);
  const profile: unknown = await response.json();
  if (
    !profile
    || typeof profile !== 'object'
    || typeof (profile as SaveProfile).id !== 'string'
    || typeof (profile as SaveProfile).token !== 'string'
  ) {
    throw new Error('Réponse de profil invalide.');
  }
  try {
    globalThis.localStorage?.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // The returned token remains usable for this page session.
  }
  return profile as SaveProfile;
};

const reportApiFailure = (error: unknown): void => {
  if (apiFailureReported) return;
  apiFailureReported = true;
  console.warn('Sauvegarde distante indisponible ; la sauvegarde locale reste active.', error);
};

export const loadLocalGameSnapshot = (): GameSnapshot | null => readLocalSnapshot();

export const saveGameSnapshot = async (snapshot: GameSnapshot): Promise<boolean> => {
  const persistedSnapshot = { ...snapshot, savedAt: new Date().toISOString() };
  try {
    globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify(persistedSnapshot));
  } catch {
    console.warn('Le navigateur n’a pas pu écrire la sauvegarde locale.');
  }
  saveWorldProgress(snapshot.progress);

  try {
    const profile = await getProfile();
    const response = await fetch(`${API_URL}/saves`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${profile.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ save: persistedSnapshot }),
    });
    if (!response.ok) throw new Error(`Écriture distante impossible (${response.status}).`);
    apiFailureReported = false;
    return true;
  } catch (error) {
    reportApiFailure(error);
    return false;
  }
};

export const loadRemoteGameSnapshot = async (): Promise<GameSnapshot | null> => {
  try {
    const profile = await getProfile();
    const response = await fetch(`${API_URL}/saves`, {
      headers: { Authorization: `Bearer ${profile.token}` },
    });
    if (!response.ok) throw new Error(`Lecture distante impossible (${response.status}).`);
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object') throw new Error('Réponse de sauvegarde invalide.');
    const snapshot = (result as { save?: unknown }).save;
    apiFailureReported = false;
    return isValidSnapshot(snapshot) ? snapshot : null;
  } catch (error) {
    reportApiFailure(error);
    return null;
  }
};

export const createGameSnapshot = (
  worldIndex: number,
  checkpointId: string,
  checkpointX: number,
  checkpointY: number,
): GameSnapshot => ({
  worldIndex,
  checkpointId,
  checkpointX,
  checkpointY,
  progress: loadWorldProgress(),
  savedAt: new Date().toISOString(),
});
