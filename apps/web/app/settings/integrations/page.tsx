import { SectionCard } from '../../../components/ui'

export default function IntegrationsPage() {
  return (
    <main data-view="settings-integrations">
      <div className="page-header">
        <h2>Integrations</h2>
        <p className="lede">Nango OAuth — CRM, email and ad accounts connect through the customer&apos;s own logins</p>
      </div>
      <SectionCard
        title="Connected accounts"
        subtitle="Nango OAuth · connecting to customer production systems is itself a P0 approval gate"
      >
        <table className="data">
          <thead>
            <tr>
              <th>Integration</th>
              <th>Used by</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>CRM (HubSpot)</td>
              <td>Intent Signal (read-only) · Conversion (approval-queued writes)</td>
              <td>read · gated write</td>
            </tr>
            <tr>
              <td>Email</td>
              <td>Outreach</td>
              <td>approval-gated send</td>
            </tr>
            <tr>
              <td>Google Ads</td>
              <td>Ad</td>
              <td>read-only in v1.0</td>
            </tr>
            <tr>
              <td>LinkedIn Ads</td>
              <td>Ad</td>
              <td>read-only in v1.0</td>
            </tr>
          </tbody>
        </table>
        <p className="lede">
          OAuth connection flows are wired with the v3.2 code-alignment follow-up; this page maps where
          each integration is used and what access it has.
        </p>
      </SectionCard>
    </main>
  )
}
