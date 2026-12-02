import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Hardcoded-copy guard (spec art_FqHbxDaa, risk "漏翻"): view components and
 * pages must not carry bare English string literals or JSX text — user-facing
 * copy goes through the dictionary (t('key')), whose dotted keys are exempt.
 * Backend/data strings (D3) are not this test's concern: it scans web UI only.
 */

const WEB_ROOT = join(__dirname, '..', '..')
const SCAN_DIRS = ['components', 'app'].map((dir) => join(WEB_ROOT, dir))

/** Attributes whose values are code, not copy. */
const EXEMPT_ATTRIBUTES = /className|data-[\w-]+|aria-[\w-]+|type=|href=|key=|id=|lang=|title=/g
/** English-looking token sequence inside JSX text or a literal. */
const ENGLISH_TEXT = /\b[A-Z][a-z]+(?:[ '-][A-Za-z][a-z]+)+\b/

function isTestFile(path: string): boolean {
  return /\.test\.[tj]sx?$/.test(path)
}

/** Every .tsx/.ts source file under the scanned dirs, tests excluded. */
function walk(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.[tj]sx?$/.test(entry) && !isTestFile(full)) out.push(full)
  }
  return out
}

/** Source with comments and exempt attribute values blanked. */
function scrub(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ')
    .replace(/(className|data-[\w-]+|aria-[\w-]+)=\{?["'][^"']*["']\}?/g, ' ')
    .replace(/(href|type|key)=\{?["'][^"']*["']\}?/g, ' ')
}

describe('no bare English copy in view components and pages (spec art_FqHbxDaa)', () => {
  const violations: string[] = []

  for (const dir of SCAN_DIRS) {
    for (const file of walk(dir)) {
      const rel = file.replace(`${WEB_ROOT}/`, '')
      const source = scrub(readFileSync(file, 'utf8'))

      // String literals: dictionary keys (dotted) are the intended argument
      // shape; anything else reading like English prose is a leak.
      const literals = [...source.matchAll(/'([^'\n]+)'|`([^`\n]+)`/g)]
      for (const match of literals) {
        const value = match[1] ?? match[2] ?? ''
        if (value.includes('.') && !value.includes(' ')) continue // t('key.path')
        if (ENGLISH_TEXT.test(value)) violations.push(`${rel}: literal "${value.trim()}"`)
      }

      // JSX text nodes: >Copy here< — dictionary rendering puts {…} inside.
      const jsxText = [...source.matchAll(/>\s*([^<>{}\n]+?)\s*</g)]
      for (const match of jsxText) {
        const text = (match[1] ?? '').replace(/&[\w#]+;/g, ' ').trim()
        if (text.length > 0 && ENGLISH_TEXT.test(text)) violations.push(`${rel}: JSX text "${text}"`)
      }
    }
  }

  it('finds no hardcoded user-facing English strings', () => {
    expect(violations, `hardcoded copy leaked (use the dictionary):\n${violations.join('\n')}`).toEqual([])
  })

  it('scanned a meaningful number of files (guard is not vacuously green)', () => {
    const scanned = SCAN_DIRS.flatMap((dir) => walk(dir))
    expect(scanned.length).toBeGreaterThan(15)
  })
})
