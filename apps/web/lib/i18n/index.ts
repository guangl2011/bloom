/**
 * Locale plumbing for the dashboard i18n layer (spec art_FqHbxDaa, decision D1/D4).
 *
 * The locale lives in a cookie, not localStorage: RSC pages read it on the
 * server, so the first paint is already in the chosen language with no client
 * flash. Write path is the browser (Language menu); read path is both RSC
 * (`next/headers`) and client (document.cookie).
 */
import { en, type Dictionary, type TranslationKey } from './en'
import { zhCN } from './zh-CN'

// Re-export the dictionary types — consumers (agents.ts, decision-input.ts)
// import them from the i18n surface, not from the en file directly.
export type { Dictionary, TranslationKey }

export const LOCALES = ['en', 'zh-CN'] as const
export type Locale = (typeof LOCALES)[number]

/** The locale cookie — 30-day persistence per spec decision D4. */
export const LOCALE_COOKIE = 'bloom_locale'
const LOCALE_COOKIE_MAX_AGE = 30 * 24 * 60 * 60

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  'zh-CN': zhCN,
}

export const DEFAULT_LOCALE: Locale = 'en'

export type Translator = (key: TranslationKey, params?: Record<string, string | number>) => string

/** Pure interpolation — `{name}` style placeholders; missing params render as empty. */
export function formatMessage(template: string, params?: Record<string, string | number>): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, param: string) => {
    const value = params[param]
    return value === undefined ? match : String(value)
  })
}

/** Pure lookup against one dictionary — the RSC-side t(). Unknown keys are a type error. */
export function translate(dictionary: Dictionary, key: TranslationKey, params?: Record<string, string | number>): string {
  return formatMessage(dictionary[key], params)
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Server-side dictionary pick with fallback to the default locale. */
export function dictionaryForLocale(locale: string | undefined): Dictionary {
  return DICTIONARIES[isLocale(locale ?? '') ? (locale as Locale) : DEFAULT_LOCALE]
}

/** Bound RSC translator — one call per page render, then t(key, params) everywhere. */
export function translatorForLocale(locale: Locale): Translator {
  return (key, params) => translate(DICTIONARIES[locale], key, params)
}

/**
 * RSC read — the page's locale from the request cookie. Server-only import
 * (next/headers); client components use readLocaleFromCookie instead.
 */
export async function getLocaleServer(): Promise<Locale> {
  const { cookies } = await import('next/headers')
  const store = await cookies()
  const value = store.get(LOCALE_COOKIE)?.value
  return isLocale(value ?? '') ? (value as Locale) : DEFAULT_LOCALE
}

/** Client read — parse document.cookie for the locale cookie. */
export function readLocaleFromCookie(cookieString: string): Locale | null {
  for (const pair of cookieString.split(';')) {
    const [name, ...rest] = pair.trim().split('=')
    if (name === LOCALE_COOKIE) {
      const value = rest.join('=')
      if (isLocale(value)) return value
    }
  }
  return null
}

/** Client write — persist the choice for 30 days (decision D4). */
export function writeLocaleCookie(locale: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${locale}; max-age=${LOCALE_COOKIE_MAX_AGE}; path=/; samesite=lax`
}
