import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CyclicList } from './CyclicList'

const noop = vi.fn()

describe('CyclicList', () => {
  it('keeps add form on the same grid as the header while spacing inputs inside cells', () => {
    render(
      <CyclicList
        messages={[]}
        onAdd={noop}
        onRemove={noop}
        onStart={noop}
        onStop={noop}
      />,
    )

    expect(screen.getByTestId('cyclic-add-form')).toHaveClass('grid-cols-[96px_1fr_76px_76px_80px]')
    expect(screen.getByTestId('cyclic-add-form')).not.toHaveClass('gap-x-[8px]')
    expect(screen.getByTestId('cyclic-id-cell')).toHaveClass('-ml-[9px]', 'pr-[8px]')
    expect(screen.getByTestId('cyclic-data-cell')).toHaveClass('-ml-[9px]', 'pr-[8px]')
    expect(screen.getByTestId('cyclic-period-cell')).toHaveClass('-ml-[9px]', 'pr-[8px]')
    expect(screen.getByTestId('cyclic-add-action-cell')).toHaveClass('col-span-2')
  })
})
