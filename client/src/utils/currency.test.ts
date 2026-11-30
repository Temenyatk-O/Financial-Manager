import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatCurrency } from './currency.ts';

describe('formatCurrency', () => {
  test('formats USD in EN locale', () => {
    assert.equal(formatCurrency(1234.5, 'USD', 'EN'), '$1,234.50');
  });

  test('formats negative numbers cleanly', () => {
    const formatted = formatCurrency(-45.5, 'USD', 'EN');
    assert.ok(formatted.includes('45.50'));
    assert.ok(formatted.includes('-'));
  });

  test('formats EUR and GBP currencies', () => {
    const eur = formatCurrency(99.9, 'EUR', 'EN');
    const gbp = formatCurrency(99.9, 'GBP', 'EN');
    assert.ok(eur.includes('99.90'));
    assert.ok(gbp.includes('99.90'));
  });

  test('handles NaN and invalid currency codes safely', () => {
    assert.equal(formatCurrency(Number.NaN, 'USD', 'EN'), '$0.00');
    assert.equal(formatCurrency(50, 'INVALID', 'EN'), '$50.00');
  });
});
