'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { DASHBOARD_NAV, SETTINGS_NAV, USER_MENU, WORKFORCE_NAV } from '../lib/agents'

type NavItem = { href?: string; label: string }

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * A click-to-expand sidebar group (spec §4.1: "groups expand on click").
 * The head is a real button so the expand state is keyboard-reachable.
 */
function NavGroup({
  id,
  icon,
  title,
  items,
  defaultOpen,
  pathname,
}: {
  id: string
  icon: string
  title: string
  items: ReadonlyArray<NavItem>
  defaultOpen: boolean
  pathname: string | null
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={`nav-group${open ? ' open' : ''}`} data-nav-group={id}>
      <button
        type="button"
        className="nav-group-head"
        aria-expanded={open}
        aria-controls={`nav-items-${id}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-ico" aria-hidden="true">
          {icon}
        </span>
        <span className="nav-group-title">{title}</span>
        <span className="nav-chev" aria-hidden="true">
          ▶
        </span>
      </button>
      <div className="nav-items" id={`nav-items-${id}`} hidden={!open}>
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              className={`nav-item${isActive(pathname, item.href) ? ' active' : ''}`}
            >
              {item.label}
            </Link>
          ) : (
            <span key={item.label} className="nav-item nav-item--static">
              {item.label}
            </span>
          ),
        )}
      </div>
    </div>
  )
}

/**
 * The v3.2 navigation — a fixed left sidebar, the product's only navigation
 * surface (spec locked decision 14: left sidebar only, no top navigation bar).
 * Groups: Dashboard, Revenue Workforce (one page per agent), and bottom-left
 * Settings + user menu.
 */
export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="sidebar" data-component="sidebar">
      <div className="side-logo">
        <span className="dot" aria-hidden="true" />
        Bloom <small>by Spotlize</small>
      </div>

      <NavGroup
        id="dashboard"
        icon="🏠"
        title="Dashboard"
        items={DASHBOARD_NAV}
        defaultOpen
        pathname={pathname}
      />
      <NavGroup
        id="workforce"
        icon="⚡"
        title="Revenue Workforce"
        items={WORKFORCE_NAV}
        defaultOpen={false}
        pathname={pathname}
      />

      <div className="sidebar-bottom">
        <div className="nav-sep" />
        <NavGroup
          id="settings"
          icon="⚙️"
          title="Settings"
          items={SETTINGS_NAV}
          defaultOpen={false}
          pathname={pathname}
        />
        <NavGroup
          id="user"
          icon="👤"
          title="Richard"
          items={USER_MENU}
          defaultOpen={false}
          pathname={pathname}
        />
      </div>
    </aside>
  )
}
