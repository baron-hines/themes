# Materia UI

**A 1997 game menu, as a design system.** Materia UI recreates the menus of the PlayStation *Final Fantasy VII*: blue gradient windows in a silver bevel, pixel fonts with hard shadows, and a gloved hand that points at whatever you're on.

It's not ours. It's [bruceblay/materia-ui](https://github.com/bruceblay/materia-ui) by Bruce Blay (MIT), kept here as a git submodule in [`upstream/`](upstream/) so it sits beside our own themes. It covers more than either of them: 45 components (dialogs, menus, date pickers, data tables, charts, toasts and more), a React package with keyboard handling, and menu sound effects. Its own docs and playground are at [materia-ui.com](https://materia-ui.com).

To build with it, follow [THEME.md](THEME.md). It has the tokens, the core components and the rules in the same shape as the other themes, written to be followed literally by people and AI agents alike. This page is the why.

## Design philosophy

As we read it from upstream:

- **Everything is a window.** Every panel is the same object: a four-corner gradient inside a six-layer silver bevel, floating on black. There are no cards, sheets or surfaces of different kinds, only windows of different sizes.
- **One window color, set once.** The four corner colors are tokens, like the game's Window Color setting. Five presets (mako green, crimson, amethyst, midnight, gold) change every window at once.
- **The hand is the focus ring.** Hover, focus and selection all show the same gloved hand cursor, bobbing beside the item. You always know where you are.
- **Cyan names things, white is the value.** Labels, titles and headings are cyan. What they label is white. Yellow is a warning, red is an error or zero, grey is only for what you can't choose.
- **Big, blocky, crisp.** Reactor7 at 32px, never smoothed, always with a hard 2px black shadow. Numbers that line up use wide bitmap digits.
- **Numbers with a limit are gauges.** HP, MP, EXP and Limit bars become CPU, memory, disk and progress.

## Foundations

| | |
|---|---|
| **Color** | Black ground. Window corners `--mako-win-tl`, `-tr`, `-bl`, `-br`. Bevel `--mako-border-*`. Ink `--mako-ink`, `--mako-ink-label` (cyan), `--mako-ink-muted`, `--mako-ink-yellow`, `--mako-ink-red`, `--mako-ink-green`. Gauge gradients `--mako-hp-*` and `--mako-mp-*`. |
| **Type** | Reactor7 for everything. Silkscreen (as Mako Pixel) for short bitmap labels. Press Start 2P (as Mako Num) for numbers. |
| **Space** | No scale. Windows pad 8px by 14px; lists and tables are tight, like a game menu. |
| **Shape** | `--mako-radius` 6px on windows and buttons, 4px on badges. |
| **Depth** | The bevel, plus one drop shadow under every window. |
| **Sprites** | The hand cursor, Materia orbs, sockets and slider thumb, as PNGs scaled with `image-rendering: pixelated`. |
| **Sound** | Optional menu sounds in the React package. |

## How it's kept here

The theme lives in [`upstream/`](upstream/), a git submodule pinned to one upstream commit. Nothing outside this repo needs it: [THEME.md](THEME.md) carries copies of the parts it uses, and loads fonts and sprites from jsDelivr, so projects that use this repo as a submodule (like baron-hines.github.io) don't need `--recursive`.

To get the upstream source after cloning this repo:

```powershell
git submodule update --init materia-ui/upstream
```

To move to a newer upstream version:

1. Check out the new commit in the submodule, for example the commit of a new npm release:

   ```powershell
   git -C materia-ui/upstream fetch
   ```

   ```powershell
   git -C materia-ui/upstream checkout <commit>
   ```

2. Bring THEME.md in step. Without `--write` it only says whether anything would change:

   ```powershell
   node scripts/sync-materia-ui.mjs --write
   ```

3. Read the diff of THEME.md, fix the hand-written parts if upstream renamed a class, and commit the submodule and THEME.md together.

Pin the submodule to the commit an npm release was built from. THEME.md links fonts from the npm package of the version in the submodule's `package.json`, and upstream's `main` can run ahead of its last release.

## Licensing

- The code is MIT.
- Reactor7, the main font, is by Caveras on FontStruct under **CC BY-NC-SA 3.0: non-commercial only.** On a commercial project, swap `--mako-font` for another pixel font. Silkscreen and Press Start 2P are under the SIL Open Font License.
- *Final Fantasy VII* is a trademark of Square Enix. Upstream is an unofficial fan project, and its playground ships character portraits and music from the game. THEME.md uses none of those, only the CSS, fonts and UI sprites.

## Where it's used

Nowhere yet. It's here to be presented beside [Tidewater](../tidewater/) and [Neon Terminal](../neon-terminal/) and to try on new projects. It's dark only and doesn't pair with a light theme.
