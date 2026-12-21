#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export function auditBatesSequence(inputTextOrBuf, prefix = '') {
  const text = Buffer.isBuffer(inputTextOrBuf) ? inputTextOrBuf.toString('latin1') : String(inputTextOrBuf);
  const esc = prefix ? prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '[A-Z]{2,12}[_-]?';
  const re = new RegExp(`\\b(${esc})(\\d{4,9})\\b`, 'g');
  const seen = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    seen.push({ stamp: m[0], prefix: m[1], num: Number(m[2]), width: m[2].length });
  }
  const counts = new Map();
  for (const item of seen) counts.set(item.stamp, (counts.get(item.stamp) || 0) + 1);
  const duplicates = [...counts.entries()].filter(([, c]) => c > 1).map(([stamp, count]) => ({ stamp, count }));
  const byPrefix = new Map();
  for (const item of seen) {
    if (!byPrefix.has(item.prefix)) byPrefix.set(item.prefix, new Set());
    byPrefix.get(item.prefix).add(item.num);
  }
  const gaps = [];
  const ranges = [];
  for (const [pfx, numSet] of byPrefix.entries()) {
    const sorted = [...numSet].sort((a, b) => a - b);
    ranges.push({ prefix: pfx, start: sorted[0], end: sorted[sorted.length - 1], uniqueCount: sorted.length });
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - sorted[i - 1] > 1) {
        gaps.push({ prefix: pfx, missingFrom: sorted[i - 1] + 1, missingTo: sorted[i] - 1 });
      }
    }
  }
  const hasMetadataInfo = /\/(Author|Creator|Producer)\s*\(/.test(text);
  const eofRevisions = (text.match(/%%EOF/g) || []).length;
  return {
    totalMatches: seen.length,
    uniqueStamps: counts.size,
    ranges,
    duplicates,
    gaps,
    hasMetadataInfo,
    eofRevisions,
    pass: seen.length > 0 && duplicates.length === 0 && gaps.length === 0
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const jsonFlag = args.includes('--json');
  const pfxIdx = args.indexOf('--prefix');
  const prefix = pfxIdx !== -1 ? args[pfxIdx + 1] || '' : '';
  const file = args.find((a, i) => !a.startsWith('-') && (pfxIdx === -1 || i !== pfxIdx + 1));
  if (!file) {
    console.error('Usage: pdf-bates-audit <file.pdf|text.txt> [--prefix PROD-] [--json]');
    process.exit(2);
  }
  const res = auditBatesSequence(readFileSync(file), prefix);
  if (jsonFlag) {
    console.log(JSON.stringify({ file: basename(file), ...res }, null, 2));
  } else {
    console.log(`File: ${basename(file)} | Matches: ${res.totalMatches} | Unique: ${res.uniqueStamps} | PASS: ${res.pass}`);
    console.log(`Duplicates: ${res.duplicates.length} | Gaps: ${res.gaps.length} | %%EOF revisions: ${res.eofRevisions}`);
  }
}
