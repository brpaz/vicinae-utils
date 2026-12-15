# vicinae-utils

> Shared utilities for Vicinae extensions

## 🚀 Getting started

### Installation

The package is published to GitHub Packages. Point the `@brpaz` scope at it in the consuming project's `.npmrc`:

```ini
@brpaz:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

`NODE_AUTH_TOKEN` is a GitHub token with `read:packages` (in GitHub Actions, `secrets.GITHUB_TOKEN`). Then:

```sh
npm install @brpaz/vicinae-utils
```

### Terminal

`openInTerminal` opens a detached terminal window, optionally in a directory and running a command. The terminal is a free-text command; leave it empty to use `xdg-terminal-exec`, which follows `~/.config/xdg-terminals.list`.

```ts
import { getPreferenceValues } from '@vicinae/api'
import { openInTerminal } from '@brpaz/vicinae-utils'

const { terminal } = getPreferenceValues<{ terminal?: string }>()

await openInTerminal({ terminal, cwd: '/home/me/project', command: ['nvim'] })
```

`ghostty`, `alacritty`, `kitty`, `foot`, `gnome-terminal` and `ptyxis` get their native working-directory and exec flags, so without a `command` they still run their own default (for example a session launcher). Any other terminal gets the command appended and the directory applied through `sh`.

### Running commands

`runCommand(command, args, options)` runs a program without a shell and resolves with its trimmed stdout. It rejects with `CommandNotFoundError` when the program is not on `PATH` (with an optional `installHint`) and with `CommandFailedError` (`stderr`, `exitCode`) otherwise.

```ts
import { CommandNotFoundError, runCommand } from '@brpaz/vicinae-utils'

try {
  const state = await runCommand('firewall-cmd', ['--state'], {
    installHint: 'sudo dnf install firewalld',
  })
} catch (error) {
  if (error instanceof CommandNotFoundError) {
    // show error.message
  }
}
```

### Storage

`createJsonStore(storage, key, fallback)` keeps a typed JSON value in Vicinae's `LocalStorage`. Missing, non-string or corrupt data yields the fallback.

```ts
import { LocalStorage } from '@vicinae/api'
import { createJsonStore } from '@brpaz/vicinae-utils'

const bookmarks = createJsonStore<Bookmark[]>(LocalStorage, 'bookmarks', [])

await bookmarks.update((items) => [newBookmark, ...items])
```

### UI components

Components live in the `@brpaz/vicinae-utils/ui` entry point, which needs `@vicinae/api` and `react` in the consuming extension.

`ErrorEmptyView` is the empty state for a list that failed to load: a warning icon, a title, the error text, and an optional Retry action (Ctrl+R). Children are added to the action panel before Retry.

```tsx
import { ErrorEmptyView } from '@brpaz/vicinae-utils/ui'

<List>
  <ErrorEmptyView title="Could not read zones" description={error} onRetry={refresh}>
    <Action.OpenInBrowser title="Open Documentation" url={docsUrl} />
  </ErrorEmptyView>
</List>
```

## 📃 License

Distributed under the MIT License. See [LICENSE](LICENSE) file for details.
