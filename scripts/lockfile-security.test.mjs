// Regression checks for transitive dependency security floors in pnpm-lock.yaml.
// Run with: pnpm test:deps
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const lockfile = readFileSync(new URL('../pnpm-lock.yaml', import.meta.url), 'utf8')

function resolvedVersions(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
  const pattern = new RegExp(`^ {2}'?${escaped}@(\\d+\\.\\d+\\.\\d+[^:'(]*)'?:`, 'gm')
  return [...new Set([...lockfile.matchAll(pattern)].map((m) => m[1]))]
}

function compare(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i]
  return 0
}

// GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f: fixed in 7.1.2 (7.1.0/7.1.1).
// Stay on 7.x: 8.0.0 is ESM-only and drops spawn.sync, which cross-env and eslint need.
test('cross-spawn resolves only to >=7.1.2 <8.0.0', () => {
  const versions = resolvedVersions('cross-spawn')
  assert.ok(versions.length > 0, 'expected cross-spawn in pnpm-lock.yaml')
  for (const v of versions) {
    assert.ok(compare(v, '7.1.2') >= 0, `cross-spawn@${v} is vulnerable; need >=7.1.2`)
    assert.ok(
      compare(v, '8.0.0') < 0,
      `cross-spawn@${v} is 8.x, which cross-env and eslint cannot load`,
    )
  }
})

// GHSA-hrxw-jjj6-2g2j (CVE-2026-144292): SAFE_FOR_TEMPLATES bypass via nested <form>, fixed in 3.5.0.
// Pulled in by posthog-js and @posthog/browser-common, which accept ^3.4.13. Stay on 3.x.
test('dompurify resolves only to >=3.5.0 <4.0.0', () => {
  const versions = resolvedVersions('dompurify')
  assert.ok(versions.length > 0, 'expected dompurify in pnpm-lock.yaml')
  for (const v of versions) {
    assert.ok(compare(v, '3.5.0') >= 0, `dompurify@${v} is vulnerable; need >=3.5.0`)
    assert.ok(compare(v, '4.0.0') < 0, `dompurify@${v} is 4.x, outside what posthog-js accepts`)
  }
})
