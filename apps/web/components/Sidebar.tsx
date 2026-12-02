'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { DASHBOARD_NAV, SETTINGS_NAV, USER_MENU, WORKFORCE_NAV } from '../lib/agents'
import { useLocale } from '../lib/i18n/LocaleProvider'
import type { TranslationKey } from '../lib/i18n/en'

type NavItem = { href: string; labelKey: TranslationKey }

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
  children,
}: {
  id: string
  icon: string
  title: string
  items: ReadonlyArray<NavItem>
  defaultOpen: boolean
  pathname: string | null
  /** Optional body override — used by the user menu's language toggle. */
  children?: ReactNode
}) {
  const { t } = useLocale()
  // Restyle brief b: when the current page lives inside this group, the group
  // starts open with the active item highlighted — Revenue Workforce no
  // longer stays collapsed on /outreach or /intent-signal.
  const containsCurrentPage = items.some((item) => isActive(pathname, item.href))
  const [open, setOpen] = useState(defaultOpen || containsCurrentPage)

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
        {children ?? items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item${isActive(pathname, item.href) ? ' active' : ''}`}
          >
            {t(item.labelKey)}
          </Link>
        ))}
      </div>
    </div>
  )
}

/**
 * The Language menu entry — the real EN / 中文 toggle (spec art_FqHbxDaa):
 * clicking one writes the locale cookie and refreshes the RSC tree, so the
 * whole dashboard — server components included — switches instantly.
 */
function LanguageToggle() {
  const { locale, setLocale } = useLocale()

  return (
    <span className="nav-item nav-item--static language-toggle">
      <button
        type="button"
        className={`lang-btn${locale === 'en' ? ' active' : ''}`}
        aria-pressed={locale === 'en'}
        onClick={() => setLocale('en')}
      >
        EN
      </button>
      <span aria-hidden="true"> · </span>
      <button
        type="button"
        className={`lang-btn${locale === 'zh-CN' ? ' active' : ''}`}
        aria-pressed={locale === 'zh-CN'}
        onClick={() => setLocale('zh-CN')}
      >
        中文
      </button>
    </span>
  )
}

/**
 * The v3.2 navigation — a fixed left sidebar, the product's only navigation
 * surface (spec locked decision 14: left sidebar only, no top navigation bar).
 * Groups: Dashboard, Revenue Workforce (one page per agent), and bottom-left
 * Settings + user menu.
 */
export function Sidebar() {
  const { t } = useLocale()
  const pathname = usePathname()

  return (
    <aside className="sidebar" data-component="sidebar">
      <div className="side-logo">
        <span className="dot" aria-hidden="true" />
        {t('brand.name')} <small>{t('brand.tagline')}</small>
      </div>

      <NavGroup
        id="dashboard"
        icon="🏠"
        title={t('nav.group.dashboard')}
        items={DASHBOARD_NAV}
        defaultOpen
        pathname={pathname}
      />
      <NavGroup
        id="workforce"
        icon="⚡"
        title={t('nav.group.workforce')}
        items={WORKFORCE_NAV}
        defaultOpen={false}
        pathname={pathname}
      />

      <div className="sidebar-bottom">
        <div className="nav-sep" />
        <NavGroup
          id="settings"
          icon="⚙️"
          title={t('nav.group.settings')}
          items={SETTINGS_NAV}
          defaultOpen={false}
          pathname={pathname}
        />
        <NavGroup
          id="user"
          icon="👤"
          title={t('nav.group.user')}
          items={[]}
          defaultOpen={false}
          pathname={pathname}
        >
          <UserMenuItems />
        </NavGroup>
      </div>
    </aside>
  )
}

/** User-menu body — inert display entries plus the wired language toggle. */
function UserMenuItems() {
  const { t } = useLocale()
  return (
    <>
      {USER_MENU.map((item) =>
        item.kind === 'language' ? (
          <LanguageToggle key="language" />
        ) : (
          <span key={item.labelKey} className="nav-item nav-item--static">
            {t(item.labelKey)}
          </span>
        ),
      )}
    </>
  )
}
