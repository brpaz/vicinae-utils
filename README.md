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

## Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 🫶 Support

If you find this project helpful and would like to support its development, there are a few ways you can contribute:

[![Sponsor me on GitHub](https://img.shields.io/badge/Sponsor-%E2%9D%A4-%23db61a2.svg?&logo=github&logoColor=red&&style=for-the-badge&labelColor=white)](https://github.com/sponsors/brpaz)

<a href="https://www.buymeacoffee.com/Z1Bu6asGV" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png" alt="Buy Me A Coffee" style="height: auto !important;width: auto !important;" ></a>

## 📃 License

Distributed under the MIT License. See [LICENSE](LICENSE.md) file for details.

## 📩 Contact

- Bruno Paz - [https://brunopaz.dev](https://brunopaz.dev) - oss@brunopaz.dev

- Source Url: [https://github.com/brpaz/vicinae-utils](https://github.com/brpaz/vicinae-utils)
