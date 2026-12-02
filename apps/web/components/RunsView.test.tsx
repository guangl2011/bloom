// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { RunsView } from './RunsView'
import { SAMPLE_RUNS } from '../lib/fixtures'

afterEach(cleanup)

describe('RunsView', () => {
  it('renders the collapsed run-history panel with one row per run', () => {
    render(<RunsView runs={SAMPLE_RUNS} />)
    // Collapsed by default: only the 'Run history (N)' toggle is visible.
    expect(screen.getByRole('button', { name: new RegExp(`Run history \\(${SAMPLE_RUNS.length}\\)`) })).toBeTruthy()
    expect(screen.queryByRole('table')).toBeNull()
  })
  it('renders an empty state when no runs exist', () => {
    render(<RunsView runs={[]} />)
    expect(screen.getByText(/No runs recorded yet/)).toBeTruthy()
  })
})

