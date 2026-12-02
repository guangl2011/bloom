import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Sidebar } from '../components/Sidebar'
import './dashboard.css'

export const metadata: Metadata = {
  title: 'Bloom — Revenue Workforce Dashboard',
  description: 'Bloom v1.0 operations dashboard: intent signals, agents, pipeline runs, approvals, credits, leads',
}

/**
 * v3.2 shell (spec §4.1, locked decision 14): navigation is the fixed left
 * sidebar only — there is no top navigation bar. The sidebar owns the
 * Dashboard / Revenue Workforce / Settings + user-menu groups.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Sidebar />
        <div className="main">{children}</div>
      </body>
    </html>
  )
}
