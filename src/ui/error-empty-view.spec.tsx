import type { ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@vicinae/api', () => ({
  Icon: { Warning: 'warning', ArrowClockwise: 'refresh' },
  List: { EmptyView: 'EmptyView' },
  ActionPanel: 'ActionPanel',
  Action: 'Action',
}))

const { ErrorEmptyView } = await import('./error-empty-view.js')

type Props = {
  title: string
  description?: string
  icon: string
  actions?: ReactElement<{ children: unknown[] }>
}

const render = (props: Parameters<typeof ErrorEmptyView>[0]) =>
  (ErrorEmptyView(props) as ReactElement<Props>).props

describe('ErrorEmptyView', () => {
  it('shows a warning with the title and string description', () => {
    expect(render({ title: 'Failed', description: 'boom' })).toMatchObject({
      icon: 'warning',
      title: 'Failed',
      description: 'boom',
    })
  })

  it('uses the message of an Error description', () => {
    expect(
      render({ title: 'Failed', description: new Error('boom') }).description
    ).toBe('boom')
  })

  it('renders no action panel without retry or children', () => {
    expect(render({ title: 'Failed' }).actions).toBeUndefined()
  })

  it('lists children before the retry action', () => {
    const onRetry = vi.fn()
    const { actions } = render({
      title: 'Failed',
      onRetry,
      children: 'extra' as never,
    })
    const [extra, retry] = actions!.props.children as [
      string,
      ReactElement<{ title: string; onAction: () => void }>,
    ]

    expect(extra).toBe('extra')
    expect(retry.props.title).toBe('Retry')
    retry.props.onAction()
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
