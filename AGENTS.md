# AGENTS.md

## Commands

- `bun install`
- `bun run build --plugins-dir themes`
- `bun run lint`
- `bun run lint:types`
- `./gradlew packageHackerTheme` (on this machine pass `-PjsTool=bun -PjsToolPath=C:\Users\lukas\.bun\bin\bun.exe` if Gradle picks a broken npm)
- `bun run serve`

## Layout

- `themes/hacker-theme/` is the only plugin. It registers the Hacker color theme.
- `plugins/` is unused and kept so the template layout still matches Gradle discovery.
- Palette values live in `themes/hacker-theme/js/palette.ts`.

## Conventions

- Theme plugins depend on `valenced.api.themes` and register in `preInit`.
- Colors are `#RRGGBB` or `#RRGGBBAA`.
- Keep the Matrix green / pure black values from the original Hacker CSS theme.

## Gotchas

- Theme plugins are managed from **Settings > Valenced > Themes**, not the Plugins page.
- `getColors` should stay cheap. Discord caches some styles until **Reload to apply changes**.
- Raw palette overrides apply to every base theme. Semantic maps cover light mode separately.
- `plugins/*/tsconfig.json` is gone, so `lint:types` only type-checks `themes/*/tsconfig.json`.
- Gradle's JS install can fail if it selects nvm's `npm`. Prefer Bun.

## Current work

Ship and sideload `involvex.hacker-theme` `1.0.0`.

## Learned preferences

- Use the Valenced plugin template layout and Themes API docs when changing this repo.

## Learned workspace facts

- Original CSS values live in `E:\repos\Kettu\Equicord-Themes\hacker.theme.css`.
- Valenced theme docs: https://valenced.app/docs/plugin-development/api-reference/themes/
