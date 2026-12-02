import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Sidebar } from '../components/Sidebar'
import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import { LocaleProvider } from '../lib/i18n/LocaleProvider'
import './dashboard.css'

/** Browser-tab title follows the request locale (RSC cookie read, D1). */
export async function generateMetadata(): Promise<Metadata> {
  const t = translatorForLocale(await getLocaleServer())
  return {
    title: t('app.metadata.title'),
    description: t('app.metadata.description'),
  }
}

/**
 * v3.2 shell (spec §4.1, locked decision 14): navigation is the fixed left
 * sidebar only — there is no top navigation bar. The sidebar owns the
 * Dashboard / Revenue Workforce / Settings + user-menu groups.
 *
 * The locale is read from the request cookie (decision D1) so the RSC tree —
 * sidebar included — first paints in the chosen language, and the provider
 * hands the same value to client components at hydration.
 */
export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocaleServer()
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider locale={locale}>
          <Sidebar />
          <div className="main">{children}</div>
        </LocaleProvider>
      </body>
    </html>
  )
}
