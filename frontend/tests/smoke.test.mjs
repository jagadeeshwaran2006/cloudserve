import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_PASSWORD,
  INITIAL_CATEGORIES,
  INITIAL_SERVICES,
  INITIAL_USERS
} from '../src/data/seedData.js';

test('seed data contains all three application roles with demo credentials', () => {
  const roles = new Set(INITIAL_USERS.map((u) => u.role));
  assert.ok(roles.has('CUSTOMER'));
  assert.ok(roles.has('PROVIDER'));
  assert.ok(roles.has('ADMIN'));
  for (const u of INITIAL_USERS) {
    assert.equal(u.password, DEMO_PASSWORD);
  }
});

test('seed services cover multiple categories with positive pricing', () => {
  assert.ok(INITIAL_CATEGORIES.length >= 4);
  assert.ok(INITIAL_SERVICES.length >= 6);
  for (const s of INITIAL_SERVICES) {
    assert.ok(s.price > 0);
    assert.ok(s.title.length > 3);
  }
});
