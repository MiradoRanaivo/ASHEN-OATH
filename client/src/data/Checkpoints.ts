import { VIEW } from '../config/GameConfig';

export interface Checkpoint {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
}

export const CHECKPOINTS: readonly Checkpoint[] = [
  { id: 'crypt-entrance', name: 'Crypte oubliée', x: 60, y: VIEW.groundY },
  { id: 'root-forest', name: 'Forêt des racines', x: 640, y: VIEW.groundY },
  { id: 'fallen-village', name: 'Village déchu', x: 1220, y: VIEW.groundY },
  { id: 'silent-throne', name: 'Trône du silence', x: 1800, y: VIEW.groundY },
];

export const DEFAULT_CHECKPOINT = CHECKPOINTS[0];
