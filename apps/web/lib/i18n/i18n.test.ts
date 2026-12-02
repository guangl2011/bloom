import { describe, expect, it } from 'vitest'
import { en } from './en'
import { zhCN } from './zh-CN'
import { DEFAULT_LOCALE, DICTIONARIES, formatMessage, isLocale, readLocaleFromCookie, translate } from './index'
import { formatPeriodLabel } from './formatters'

/** Flat key set of a dictionary — dotted paths sort like the source file order. */
function keySet(dictionary: Record<string, string>): string[] {
  return Object.keys(dictionary).sort()
}

describe('dictionary completeness (spec art_FqHbxDaa)', () => {
  it('zh-CN carries exactly the en key set — missing and extra keys both fail', () => {
    const enKeys = keySet(en)
    const zhKeys = keySet(zhCN)
    const missing = enKeys.filter((key) => !zhKeys.includes(key))
    const extra = zhKeys.filter((key) => !enKeys.includes(key))
    // Structured diff in the assertion message so a failure names the drift.
    expect({ missing, extra }, 'zh-CN key set must equal en key set').toEqual({ missing: [], extra: [] })
  })

  it('every dictionary is non-empty and value-typed as string', () => {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      const keys = Object.keys(dictionary)
      expect(keys.length, `${locale} must not be empty`).toBeGreaterThan(0)
      for (const key of keys) {
        expect(typeof dictionary[key as keyof typeof dictionary], `${locale}:${key}`).toBe('string')
      }
    }
  })

  it('exposes en and zh-CN as the only locales, English the default', () => {
    expect(Object.keys(DICTIONARIES).sort()).toEqual(['en', 'zh-CN'])
    expect(DEFAULT_LOCALE).toBe('en')
  })
})

describe('translate / formatMessage', () => {
  it('looks up en strings and interpolates {placeholder} params', () => {
    expect(translate(en, 'approvals.pending.title', { count: 3 })).toBe('Pending approvals (3)')
    expect(translate(en, 'agents.revenue-intelligence.name')).toBe('Intent Signal')
  })

  it('looks up zh-CN strings — agent display names localize', () => {
    expect(translate(zhCN, 'agents.revenue-intelligence.name')).toBe('意向信号')
    expect(translate(zhCN, 'agents.icp.name')).toBe('ICP 发现')
    expect(translate(zhCN, 'approvals.action.approve')).toBe('批准')
  })

  it('leaves an unknown placeholder untouched instead of corrupting copy', () => {
    expect(formatMessage('run: {runId}', {})).toBe('run: {runId}')
    expect(formatMessage('run: {runId}', { runId: 'r-1' })).toBe('run: r-1')
  })
})

describe('locale resolution', () => {
  it('accepts exactly the two shipped locales', () => {
    expect(isLocale('en')).toBe(true)
    expect(isLocale('zh-CN')).toBe(true)
    expect(isLocale('fr')).toBe(false)
  })

  it('parses the locale cookie and ignores foreign cookies', () => {
    expect(readLocaleFromCookie('other=x; bloom_locale=zh-CN; a=b')).toBe('zh-CN')
    expect(readLocaleFromCookie('bloom_locale=en')).toBe('en')
    expect(readLocaleFromCookie('other=fr')).toBeNull()
    expect(readLocaleFromCookie('bloom_locale=xx')).toBeNull()
  })

  it('localizes the credits period label — the single formatting hotspot', () => {
    const date = new Date('2026-11-15T00:00:00Z')
    expect(formatPeriodLabel(date, 'en')).toBe('November 2026')
    expect(formatPeriodLabel(date, 'zh-CN')).toBe('2026年11月')
  })
})
