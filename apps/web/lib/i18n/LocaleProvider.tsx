'use client'

/**
 * Client-side locale context — gives client components (Sidebar, ApprovalQueue,
 * view tables) the same locale the server rendered with. The provider is
 * mounted in the root layout with the RSC-read cookie value, so hydration
 * matches the first paint exactly.
 */
import { createContext, useContext, useTransition, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { DICTIONARIES, DEFAULT_LOCALE, type Locale, type Translator, translate } from '.'

interface LocaleContextValue {
  locale: Locale
  /** Bound t() for the current locale. */
  t: Translator
  /** Switch language: writes the cookie and refreshes the RSC tree. */
  setLocale: (locale: Locale) => void
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  t: (key, params) => translate(DICTIONARIES[DEFAULT_LOCALE], key, params),
  setLocale: () => {},
})

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function setLocale(next: Locale): void {
    // Cookie write is imperative (document.cookie); the RSC tree re-renders
    // from the new cookie on refresh, so every server component switches too.
    document.cookie = `bloom_locale=${next}; max-age=${30 * 24 * 60 * 60}; path=/; samesite=lax`
    startTransition(() => router.refresh())
  }

  return (
    <LocaleContext value={{ locale, t: (key, params) => translate(DICTIONARIES[locale], key, params), setLocale }}>
      <div data-locale-switching={pending ? 'true' : undefined} className="contents">
        {children}
      </div>
    </LocaleContext>
  )
}

/** Client hook — the t() helper plus the current locale and switcher. */
export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext)
}
