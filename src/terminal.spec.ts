import { describe, expect, it } from 'vitest'
import { buildTerminalInvocation } from './terminal.js'

describe('buildTerminalInvocation', () => {
  it('uses xdg-terminal-exec by default and applies cwd through sh', () => {
    const result = buildTerminalInvocation({ cwd: '/p', command: ['nvim'] })
    expect(result).toEqual({
      file: 'xdg-terminal-exec',
      cwd: '/p',
      args: ['sh', '-c', 'cd -- "$0" && exec "$@"', '/p', 'nvim'],
    })
  })

  it('opens the user shell when a generic terminal has cwd but no command', () => {
    const { args } = buildTerminalInvocation({ cwd: '/p' })
    expect(args.slice(0, 4)).toEqual([
      'sh',
      '-c',
      'cd -- "$0" && exec "$@"',
      '/p',
    ])
    expect(args).toHaveLength(5)
  })

  it('passes only the command to a generic terminal without cwd', () => {
    expect(
      buildTerminalInvocation({ terminal: 'foo --run', command: ['a', 'b'] })
    ).toEqual({ file: 'foo', args: ['--run', 'a', 'b'] })
  })

  it('treats a terminal with extra arguments as generic', () => {
    const { args } = buildTerminalInvocation({
      terminal: 'ghostty --class=x',
      cwd: '/p',
      command: ['nvim'],
    })
    expect(args[0]).toBe('--class=x')
    expect(args).toContain('sh')
  })

  it.each([
    ['ghostty', ['--working-directory=/p', '-e', 'nvim']],
    ['alacritty', ['--working-directory', '/p', '-e', 'nvim']],
    ['kitty', ['--directory', '/p', 'nvim']],
    ['foot', ['--working-directory=/p', 'nvim']],
    ['gnome-terminal', ['--working-directory=/p', '--', 'nvim']],
    ['ptyxis', ['-d', '/p', '-x', 'nvim']],
    ['/usr/bin/ghostty', ['--working-directory=/p', '-e', 'nvim']],
  ])('uses native flags for %s', (terminal, args) => {
    expect(
      buildTerminalInvocation({ terminal, cwd: '/p', command: ['nvim'] })
    ).toEqual({ file: terminal, cwd: '/p', args })
  })

  it('leaves a known terminal on its default command when none is given', () => {
    expect(
      buildTerminalInvocation({ terminal: 'ghostty', cwd: '/p' }).args
    ).toEqual(['--working-directory=/p'])
    expect(buildTerminalInvocation({ terminal: 'ghostty' }).args).toEqual([])
  })

  it('quotes the command for ptyxis', () => {
    const { args } = buildTerminalInvocation({
      terminal: 'ptyxis',
      command: ['nvim', "it's here.md"],
    })
    expect(args).toEqual(['-x', `nvim 'it'\\''s here.md'`])
  })
})
