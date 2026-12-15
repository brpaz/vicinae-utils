import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

export interface RunCommandOptions {
  cwd?: string
  env?: NodeJS.ProcessEnv
  /** Milliseconds before the process is killed. */
  timeout?: number
  /** Appended to the error message when the command is not installed. */
  installHint?: string
}

/** The executable is not on `PATH`. */
export class CommandNotFoundError extends Error {
  constructor(
    readonly command: string,
    installHint?: string
  ) {
    super(
      `${command} is not installed or not on your PATH${installHint ? `. Install it with: ${installHint}` : ''}`
    )
    this.name = 'CommandNotFoundError'
  }
}

/** The command ran and exited with an error, or was killed. */
export class CommandFailedError extends Error {
  constructor(
    readonly command: string,
    readonly args: string[],
    readonly stderr: string,
    readonly stdout: string,
    readonly exitCode: number | string | undefined,
    cause?: unknown
  ) {
    const reason = stderr || stdout
    super(
      `${[command, ...args].join(' ')} failed${reason ? `: ${reason}` : ''}`,
      { cause }
    )
    this.name = 'CommandFailedError'
  }
}

const execFileAsync = promisify(execFile)

/**
 * Runs `command` without a shell and resolves with its trimmed stdout.
 * Rejects with {@link CommandNotFoundError} or {@link CommandFailedError}.
 */
export async function runCommand(
  command: string,
  args: string[] = [],
  options: RunCommandOptions = {}
): Promise<string> {
  const { installHint, ...execOptions } = options
  try {
    const { stdout } = await execFileAsync(command, args, execOptions)
    return stdout.trim()
  } catch (error) {
    const { code, stderr, stdout } = error as NodeJS.ErrnoException & {
      stderr?: string
      stdout?: string
    }
    if (code === 'ENOENT') {
      throw new CommandNotFoundError(command, installHint)
    }
    throw new CommandFailedError(
      command,
      args,
      stderr?.trim() || '',
      stdout?.trim() || '',
      code,
      error
    )
  }
}
