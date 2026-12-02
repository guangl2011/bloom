import { parseDecisionInput, decisionErrorText } from '../../../../lib/decision-input'
import { getLocaleServer } from '../../../../lib/i18n'
import { decideApproval } from '../../../../lib/approval-gateway'
import { AlreadyDecidedError, UnknownApprovalError } from '../../../../lib/decision-store'

/**
 * Records a human approval decision for a gate action. v1.0 is single-tenant
 * (one workspace per deployment), so there is no session auth yet — workspace
 * auth arrives with the v2.0 multi-tenant data layer (docs/V2-MULTITENANT.md).
 * The decision body is untrusted input, validated before it reaches the
 * approval gateway.
 */
export async function POST(request: Request): Promise<Response> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    body = null
  }
  const parsed = parseDecisionInput(body)
  if (!parsed.ok) {
    // Validation copy is UI-generated, so it follows the request locale
    // (decision D1/D4); backend decision detail stays English (D3).
    const locale = await getLocaleServer()
    return Response.json({ error: decisionErrorText(parsed.error, locale) }, { status: 400 })
  }

  try {
    const outcome = await decideApproval(parsed.value, { serviceUrl: process.env.APPROVAL_SERVICE_URL })
    return Response.json(outcome)
  } catch (error) {
    if (error instanceof UnknownApprovalError) {
      return Response.json(
        { error: decisionErrorText('errors.unknownApproval', await getLocaleServer(), { id: error.requestId }) },
        { status: 404 },
      )
    }
    if (error instanceof AlreadyDecidedError) {
      return Response.json(
        { error: decisionErrorText('errors.alreadyDecided', await getLocaleServer(), { id: error.requestId }) },
        { status: 409 },
      )
    }
    // Unreachable with the mock path; guards the future service call.
    return Response.json({ error: error instanceof Error ? error.message : 'decision failed' }, { status: 502 })
  }
}
