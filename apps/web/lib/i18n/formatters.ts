import type { Locale } from '.'

/**
 * Locale-aware formatting for the few dynamic display values (spec: the
 * credits page periodLabel is the single formatting hotspot). Pure and
 * deterministic — the dashboard renders UTC-only timestamps elsewhere, so
 * only the period label localizes.
 */
export function formatPeriodLabel(date: Date, locale: Locale): string {
  return date.toLocaleString(locale, { month: 'long', year: 'numeric' })
}
