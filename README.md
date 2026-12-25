# Hacker Theme for Valenced

A Valenced theme plugin that ports the Equicord **Hacker** look to Discord mobile: Matrix green (`#00ff41`) on pure black (`#000000`), with the CSS theme's accent, status, mention, and light-mode values.

This repository started from the [Valenced plugin template](https://valenced.app/docs/plugin-development/getting-started/the-plugin-template). Theme plugins live under `themes/` and register through `valenced.api.themes`.

![Hacker Theme](preview.png)

## What it ships

- Color theme `involvex.hacker-theme`, group `hacker`, theme `matrix`
- Dark / Ash / Onyx mappings for Discord semantic tokens and the raw palette
- Light-mode fallback from the original CSS theme

Users pick the theme under **Settings > Valenced > Themes**. Theme plugins do not appear on the Plugins page. Use **Manage theme plugins** on the Themes screen.

## Prerequisites

- JDK 25 or later and the Android SDK
- Bun or Node.js
- Valenced API packages, either from GitHub Packages or a local Maven publish of [`Valenced/valenced`](https://github.com/Valenced/valenced)

## Build

```sh
bun install
bun run build --plugins-dir themes
./gradlew packageHackerTheme
```

The ZIP lands in `build/dist/involvex.hacker-theme@1.0.0.zip`. Sideload it with **Install from file**, or serve a local repository:

```sh
bun run serve
```

See [Testing Your Plugin](https://valenced.app/docs/plugin-development/getting-started/testing-your-plugin).

## Layout

```
themes/hacker-theme/
  manifest.json
  tsconfig.json
  js/index.ts      registers the theme in preInit
  js/palette.ts    CSS color values
  js/colors.ts     maps Discord raw and semantic tokens
  js/keys.ts       fallback semantic names
```

## Credits

Palette and terminal look come from `hacker.theme.css`, based on [midnight-discord](https://github.com/refact0r/midnight-discord) by refact0r.
