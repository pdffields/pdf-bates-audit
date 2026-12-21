import test from 'node:test';
import assert from 'node:assert/strict';
import { auditBatesSequence } from '../bin/pdf-bates-audit.mjs';

test('detects Bates sequence gaps and duplicates cleanly', () => {
  const raw = '%PDF-1.7\n(ACME-000001) Tj (ACME-000002) Tj (ACME-000002) Tj (ACME-000005) Tj\n%%EOF';
  const r = auditBatesSequence(raw, 'ACME-');
  assert.equal(r.pass, false);
  assert.equal(r.duplicates.length, 1);
  assert.equal(r.duplicates[0].stamp, 'ACME-000002');
  assert.equal(r.gaps.length, 1);
  assert.equal(r.gaps[0].missingFrom, 3);
  assert.equal(r.gaps[0].missingTo, 4);
});

test('passes clean sequential Bates range', () => {
  const raw = '%PDF-1.7\n(PROD-000100) Tj (PROD-000101) Tj (PROD-000102) Tj\n%%EOF';
  const r = auditBatesSequence(raw, 'PROD-');
  assert.equal(r.pass, true);
  assert.equal(r.uniqueStamps, 3);
});
