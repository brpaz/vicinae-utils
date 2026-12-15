import { execFile } from 'node:child_process'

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
    readonly exitCode: number | string | undefined
  ) {
    super(
      `${[command, ...args].join(' ')} failed${stderr ? `: ${stderr}` : ''}`
    )
    this.name = 'CommandFailedError'
  }
}

/**
 * Runs `command` without a shell and resolves with its trimmed stdout.
 * Rejects with {@link CommandNotFoundError} or {@link CommandFailedError}.
 */
export function runCommand(
  command: string,
  args: string[] = [],
  options: RunCommandOptions = {}
): Promise<string> {
  const { installHint, ...execOptions } = options
  return new Promise((resolve, reject) => {
    execFile(command, args, execOptions, (error, stdout, stderr) => {
      if (!error) {
        resolve(stdout.trim())
        return
      }
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        reject(new CommandNotFoundError(command, installHint))
        return
      }
      const { code } = error as NodeJS.ErrnoException
      reject(
        new CommandFailedError(
          command,
          args,
          stderr.trim() || error.message,
          code
        )
      )
    })
  })
}
