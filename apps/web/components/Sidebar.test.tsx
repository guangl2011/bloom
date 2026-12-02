// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'

const { usePathnameMock } = vi.hoisted(() => ({ usePathnameMock: vi.fn<() => string | null>() }))

vi.mock('next/navigation', () => ({
  usePathname: usePathnameMock,
}))

import { Sidebar } from './Sidebar'

afterEach(cleanup)

function renderSidebar(pathname: string | null): ReactElement {
  usePathnameMock.mockReturnValue(pathname)
  return <Sidebar />
}

describe('Sidebar (v3.2 IA — spec §4.1)', () => {
  beforeEach(() => {
    usePathnameMock.mockReset()
  })

  it('renders the Dashboard group with Overview · Pipeline · Agents, expanded by default', () => {
    render(renderSidebar('/'))
    const group = document.querySelector('[data-nav-group="dashboard"]')!
    expect(group.className).toContain('open')
    const items = [...group.querySelectorAll('a')].map((a) => a.textContent)
    expect(items).toEqual(['Overview', 'Pipeline', 'Agents'])
  })

  it('renders the Revenue Workforce group collapsed, one page per agent in v3.2 order', () => {
    render(renderSidebar('/'))
    const group = document.querySelector('[data-nav-group="workforce"]')!
    expect(group.className).not.toContain('open')
    fireEvent.click(screen.getByRole('button', { name: /Revenue Workforce/ }))
    const items = [...group.querySelectorAll('a')].map((a) => a.textContent)
    expect(items).toEqual(['Intent Signal', 'ICP Discovery', 'Lead', 'Outreach', 'Ad', 'Conversion'])
  })

  it('expands and collapses a group on click of its head', () => {
    render(renderSidebar('/'))
    const group = document.querySelector('[data-nav-group="workforce"]')!
    const head = screen.getByRole('button', { name: /Revenue Workforce/ })
    expect(group.className).not.toContain('open')
    expect(head.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(head)
    expect(group.className).toContain('open')
    expect(head.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Intent Signal')).toBeTruthy()

    fireEvent.click(head)
    expect(group.className).not.toContain('open')
    expect(head.getAttribute('aria-expanded')).toBe('false')
  })

  it('renders the bottom-left Settings and user-menu groups with the specified items', () => {
    render(renderSidebar('/'))
    const settings = document.querySelector('[data-nav-group="settings"]')!
    const user = document.querySelector('[data-nav-group="user"]')!
    // Both live in the sidebar-bottom block
    expect(settings.closest('.sidebar-bottom')).toBeTruthy()
    expect(user.closest('.sidebar-bottom')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Settings/ }))
    expect([...settings.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      '/settings/icp-config',
      '/settings/integrations',
      '/settings/credits',
    ])
    expect([...settings.querySelectorAll('a')].map((a) => a.textContent)).toEqual([
      'ICP Config',
      'Integrations',
      'Credits & Billing',
    ])

    fireEvent.click(screen.getByRole('button', { name: /Richard/ }))
    const userItems = [...user.querySelectorAll('.nav-item')].map((el) => el.textContent)
    expect(userItems).toEqual(['Profile', 'Language · EN / 中文', 'Sign out'])
  })

  it('marks the active nav item for the current route', () => {
    render(renderSidebar('/outreach'))
    const active = document.querySelector('a.nav-item.active')
    expect(active?.getAttribute('href')).toBe('/outreach')
    expect(active?.textContent).toBe('Outreach')
    expect(document.querySelector('[data-nav-group="workforce"]')!.querySelector('a.active')).toBeTruthy()
  })

  it('highlights Overview only on exactly /', () => {
    render(renderSidebar('/pipeline'))
    const links = [...document.querySelectorAll('a.nav-item')]
    const overview = links.find((a) => a.textContent === 'Overview')
    const pipeline = links.find((a) => a.textContent === 'Pipeline')
    expect(overview?.className).not.toContain('active')
    expect(pipeline?.className).toContain('active')
  })

  it('never renders a top navigation bar — the sidebar is the only nav surface', () => {
    const { container } = render(renderSidebar('/'))
    expect(container.querySelector('.masthead')).toBeNull()
    expect(container.querySelector('nav.nav')).toBeNull()
    expect(container.querySelectorAll('.sidebar')).toHaveLength(1)
  })
})
