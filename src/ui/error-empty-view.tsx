import { Action, ActionPanel, Icon, List } from '@vicinae/api'
import type { ReactNode } from 'react'

export interface ErrorEmptyViewProps {
  title: string
  /** Shown under the title; an `Error` contributes its message. */
  description?: string | Error
  /** Adds a Retry action (Ctrl+R). */
  onRetry?: () => void
  /** Extra actions, listed before Retry. */
  children?: ReactNode
}

/** Empty state for a list that failed to load. Render it inside a `List`. */
export function ErrorEmptyView({
  title,
  description,
  onRetry,
  children,
}: ErrorEmptyViewProps) {
  const hasActions = Boolean(children) || Boolean(onRetry)

  return (
    <List.EmptyView
      icon={Icon.Warning}
      title={title}
      description={
        description instanceof Error ? description.message : description
      }
      actions={
        hasActions ? (
          <ActionPanel>
            {children}
            {onRetry && (
              <Action
                title="Retry"
                icon={Icon.ArrowClockwise}
                shortcut={{ modifiers: ['ctrl'], key: 'r' }}
                onAction={onRetry}
              />
            )}
          </ActionPanel>
        ) : undefined
      }
    />
  )
}
