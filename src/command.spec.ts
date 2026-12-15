import { describe, expect, it } from 'vitest'
import {
  CommandFailedError,
  CommandNotFoundError,
  runCommand,
} from './command.js'

describe('runCommand', () => {
  it('resolves with trimmed stdout', async () => {
    await expect(runCommand('echo', ['hello'])).resolves.toBe('hello')
  })

  it('does not use a shell', async () => {
    await expect(runCommand('echo', ['$HOME;ls'])).resolves.toBe('$HOME;ls')
  })

  it('runs in the given cwd', async () => {
    await expect(runCommand('pwd', [], { cwd: '/tmp' })).resolves.toMatch(
      /tmp$/
    )
  })

  it('rejects with CommandNotFoundError and the install hint', async () => {
    const error = await runCommand('definitely-not-a-command', [], {
      installHint: 'dnf install x',
    }).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(CommandNotFoundError)
    expect((error as Error).message).toContain('dnf install x')
  })

  it('rejects with CommandFailedError carrying stderr and exit code', async () => {
    const error = await runCommand('sh', ['-c', 'echo boom >&2; exit 3']).catch(
      (e: unknown) => e
    )
    expect(error).toBeInstanceOf(CommandFailedError)
    expect((error as CommandFailedError).stderr).toBe('boom')
    expect((error as CommandFailedError).exitCode).toBe(3)
  })

  it('falls back to stdout for the message when stderr is empty', async () => {
    const error = await runCommand('sh', ['-c', 'echo reason; exit 1']).catch(
      (e: unknown) => e
    )
    expect((error as CommandFailedError).stdout).toBe('reason')
    expect((error as Error).message).toContain('reason')
  })

  it('rejects when the timeout elapses', async () => {
    await expect(
      runCommand('sleep', ['5'], { timeout: 50 })
    ).rejects.toBeInstanceOf(CommandFailedError)
  })
})
