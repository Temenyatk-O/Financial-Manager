import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiClientError } from './client.ts';

describe('ApiClientError', () => {
  test('preserves status, code, message, and details', () => {
    const details = [{ path: 'amount', message: 'Must be positive', code: 'too_small' }];
    const err = new ApiClientError(400, 'VALIDATION_ERROR', 'Validation failed', details);

    assert.equal(err.name, 'ApiClientError');
    assert.equal(err.status, 400);
    assert.equal(err.code, 'VALIDATION_ERROR');
    assert.equal(err.message, 'Validation failed');
    assert.deepEqual(err.details, details);
    assert.ok(err instanceof Error);
  });
});
