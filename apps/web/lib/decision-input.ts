/**
 * Input validation for the approval-decision API route. The client's POST
 * body is unknown data — parsed against a discriminated result, never trusted.
 *
 * Validation failures return dictionary keys (errors.*), not finished English
 * copy: the API responds with the key so any locale's client can render it,
 * and the route maps keys through the dictionary (spec art_FqHbxDaa, D3 —
 * server keys are language-neutral, rendering is localized).
 */
import { dictionaryForLocale, translate } from './i18n'
import type { TranslationKey } from './i18n/en'

export interface DecisionInput {
  id: string
  approved: boolean
  approver: string
  note?: string
}

export type DecisionParseResult = { ok: true; value: DecisionInput } | { ok: false; error: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function validationError(key: TranslationKey): { ok: false; error: string } {
  return { ok: false, error: key }
}

/** Pure parser — returns the exact constraint that failed, never a guess. */
export function parseDecisionInput(body: unknown): DecisionParseResult {
  if (!isRecord(body)) return validationError('errors.bodyMustBeJsonObject')
  if (!nonEmptyString(body.id)) return validationError('errors.idRequired')
  if (typeof body.approved !== 'boolean') return validationError('errors.approvedMustBeBoolean')
  if (!nonEmptyString(body.approver)) return validationError('errors.approverRequired')
  if (body.note !== undefined && typeof body.note !== 'string') return validationError('errors.noteMustBeString')
  return { ok: true, value: { id: body.id, approved: body.approved, approver: body.approver, note: body.note } }
}

/**
 * Renders an error dictionary key into copy for the given locale — the API
 * route uses this so HTTP error bodies stay human-readable (default English).
 */
export function decisionErrorText(
  key: string,
  locale: Parameters<typeof dictionaryForLocale>[0],
  params?: Record<string, string | number>,
): string {
  const dictionary = dictionaryForLocale(locale)
  return key in dictionary ? translate(dictionary, key as TranslationKey, params) : key
}
