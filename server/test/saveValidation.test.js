import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidSave } from '../src/saveValidation.js';

test('accepts a known checkpoint and its activated sanctuaries', () => {
  assert.equal(isValidSave({
    version: 1,
    checkpointId: 'root-forest',
    activatedCheckpointIds: ['crypt-entrance', 'root-forest'],
  }), true);
});

test('rejects unknown checkpoints and malformed save data', () => {
  assert.equal(isValidSave({
    version: 1,
    checkpointId: 'unknown',
    activatedCheckpointIds: ['unknown'],
  }), false);
  assert.equal(isValidSave({
    version: 1,
    checkpointId: 'crypt-entrance',
    activatedCheckpointIds: ['crypt-entrance', 'crypt-entrance'],
  }), false);
  assert.equal(isValidSave(null), false);
});
