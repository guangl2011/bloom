import Link from 'next/link'
import { SectionCard } from '../../../components/ui'

export default function IcpConfigPage() {
  return (
    <main data-view="settings-icp-config">
      <div className="page-header">
        <h2>ICP Config</h2>
        <p className="lede">the ICP &amp; Lead Criteria intake sheet is the customization contract</p>
      </div>
      <SectionCard
        title="Intake sheet 6 · ICP & Lead Criteria"
        subtitle="compiled into the workflow config; tunes the internal_v1 scoring model per customer"
      >
        <p>
          The customer&apos;s ICP definition, A/B/C criteria, disqualifiers and target roles come from
          intake sheet 6. The compiler turns the completed workbook into the versioned workflow config;
          ICP Discovery tunes the internal scoring model from it and the Lead agent scores against it.
        </p>
        <p className="lede">
          Editing the compiled config is a reviewed, approval-gated change — v3.2 config tooling lands
          with the code-alignment follow-up. Related: <Link href="/lead">Lead agent</Link> ·{' '}
          <Link href="/icp-discovery">ICP Discovery agent</Link>
        </p>
      </SectionCard>
    </main>
  )
}
