export const CHECKPOINT_IDS = new Set([
  'crypt-entrance',
  'root-forest',
  'fallen-village',
  'silent-throne',
]);

export function isValidSave(save) {
  if (!save || typeof save !== 'object' || Array.isArray(save)) return false;
  return save.version === 1
    && typeof save.checkpointId === 'string'
    && CHECKPOINT_IDS.has(save.checkpointId)
    && Array.isArray(save.activatedCheckpointIds)
    && save.activatedCheckpointIds.length <= CHECKPOINT_IDS.size
    && new Set(save.activatedCheckpointIds).size === save.activatedCheckpointIds.length
    && save.activatedCheckpointIds.every(
      (id) => typeof id === 'string' && CHECKPOINT_IDS.has(id),
    );
}
