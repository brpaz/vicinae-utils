import { spawn } from 'node:child_process'
import { once } from 'node:events'
import path from 'node:path'

/** Resolves the terminal through the XDG default (`xdg-terminals.list`). */
export const DEFAULT_TERMINAL = 'xdg-terminal-exec'

export interface TerminalOptions {
  /**
   * Terminal command, e.g. `ghostty` or `kitty --single-instance`.
   * Falls back to {@link DEFAULT_TERMINAL} when empty.
   */
  terminal?: string
  /** Directory the terminal (or the command) starts in. */
  cwd?: string
  /** Program and arguments to run instead of the terminal's default shell. */
  command?: string[]
}

export interface TerminalInvocation {
  file: string
  args: string[]
  cwd?: string
}

interface KnownTerminal {
  cwdArgs: (cwd: string) => string[]
  execArgs: (command: string[]) => string[]
}

const KNOWN_TERMINALS: Record<string, KnownTerminal> = {
  ghostty: {
    cwdArgs: (cwd) => [`--working-directory=${cwd}`],
    execArgs: (command) => ['-e', ...command],
  },
  alacritty: {
    cwdArgs: (cwd) => ['--working-directory', cwd],
    execArgs: (command) => ['-e', ...command],
  },
  kitty: {
    cwdArgs: (cwd) => ['--directory', cwd],
    execArgs: (command) => command,
  },
  foot: {
    cwdArgs: (cwd) => [`--working-directory=${cwd}`],
    execArgs: (command) => command,
  },
  'gnome-terminal': {
    cwdArgs: (cwd) => [`--working-directory=${cwd}`],
    execArgs: (command) => ['--', ...command],
  },
  // Ptyxis only accepts the command as a single shell string.
  ptyxis: {
    cwdArgs: (cwd) => ['-d', cwd],
    execArgs: (command) => ['-x', command.map(shellQuote).join(' ')],
  },
}

function shellQuote(value: string): string {
  return /^[\w@%+=:,./-]+$/.test(value)
    ? value
    : `'${value.replaceAll("'", `'\\''`)}'`
}

/**
 * Builds the process that opens a terminal. Known terminals get their native
 * working-directory and exec flags, so their own default command (for example a
 * session launcher) still runs when no `command` is given. Any other terminal,
 * including `xdg-terminal-exec`, is started with the command appended and the
 * working directory applied through a small `sh` wrapper, since not every
 * terminal inherits the caller's directory.
 */
export function buildTerminalInvocation(
  options: TerminalOptions = {}
): TerminalInvocation {
  const { cwd, command = [] } = options
  const [file = DEFAULT_TERMINAL, ...terminalArgs] = (
    options.terminal?.trim() || DEFAULT_TERMINAL
  ).split(/\s+/)

  const known =
    terminalArgs.length === 0 ? KNOWN_TERMINALS[path.basename(file)] : undefined
  if (known) {
    return {
      file,
      cwd,
      args: [
        ...(cwd ? known.cwdArgs(cwd) : []),
        ...(command.length ? known.execArgs(command) : []),
      ],
    }
  }

  if (!cwd) {
    return { file, args: [...terminalArgs, ...command] }
  }
  return {
    file,
    cwd,
    args: [
      ...terminalArgs,
      'sh',
      '-c',
      'cd -- "$0" && exec "$@"',
      cwd,
      ...(command.length ? command : [process.env.SHELL || 'sh']),
    ],
  }
}

/** Opens a detached terminal window; resolves once the process has spawned. */
export async function openInTerminal(
  options: TerminalOptions = {}
): Promise<void> {
  const { file, args, cwd } = buildTerminalInvocation(options)
  const child = spawn(file, args, { cwd, detached: true, stdio: 'ignore' })
  // Rejects if the process fails to start (for example, the terminal is not installed).
  await once(child, 'spawn')
  child.unref()
}
