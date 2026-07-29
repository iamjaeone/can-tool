import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SingleShotForm } from './SingleShotForm'

vi.mock('../api/transmitApi', () => ({
  sendSingleShot: vi.fn(),
}))

describe('SingleShotForm', () => {
  it('uses compact controls matching the cyclic form size', () => {
    render(<SingleShotForm />)

    expect(screen.getByLabelText('ID')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getByLabelText('Data')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getByRole('button', { name: /send once/i })).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
  })
})
