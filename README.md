# Brooklyn

English | [日本語](./README.ja.md)

<br>
<div align="center">
  <img src="demo/demo.gif" alt="Brooklyn" width="600" />
</div>
<br>

A macOS screen saver inspired by [Apple's 2018 Brooklyn event](https://www.apple.com/newsroom/2018/10/highlights-from-apples-keynote-event/). 75 mesmerizing Apple logo animations looping endlessly on your screen.

A reimplementation of [Pedro Carrasco's original Brooklyn](https://github.com/pedrommcarrasco/Brooklyn), rebuilt for Swift 6, macOS, and Apple Silicon.

## Requirements

- macOS: see the [project configuration](project.yaml) for the minimum supported version.
- Apple Silicon (arm64)

## Install

Choose either mise or Homebrew to install Brooklyn.

### mise

Requires mise 2026.8 or later.

```sh
mise bootstrap packages use -g brew-cask:nozomiishii/tap/brooklyn
```

<details>
<summary>Use Homebrew instead</summary>

```sh
brew install nozomiishii/tap/brooklyn
```

</details>

### Register the screen saver

Whichever way you installed, launch the Brooklyn app once — it registers the screen saver extension.

```
System Settings > Wallpaper > Screen Saver > Brooklyn
```

## Uninstall

### Homebrew

```sh
brew uninstall nozomiishii/tap/brooklyn
```

### mise

Remove the entry from `~/.config/mise/config.toml`, then run:

```sh
mise bootstrap packages prune --manager brew-cask
```

prune targets every mise-managed cask no longer declared in your config, not just Brooklyn.

## Customization

### Screen saver

```
System Settings > Wallpaper > Screen Saver > Brooklyn > Options…
```

- Customize OFF (default): Plays the original Apple logo animation first, then shuffles the remaining 74 and loops endlessly
- Customize ON: Pick your favorite animations and control the loop count and shuffle order

### App icon

```
Brooklyn.app > App Icon
```

- Brooklyn (default)

  <img src="demo/app-icon-brooklyn.png" alt="" width="128" />

- Classic

  <img src="demo/app-icon-classic.png" alt="" width="128" />

Your choice stays after you quit the app. The Dock icon of the running app only switches on its next launch.

## Development

- Install and select the same Xcode version used in [CI](.github/workflows/ci.yaml).
- Install mise using the [official setup guide](https://mise.jdx.dev/getting-started.html).
- Enable [mise self-updates](https://mise.jdx.dev/configuration/settings.html#self-update-auto) in your global configuration.
- From the repository root, prepare the development tools and Xcode project.

```sh
mise install --locked
mise run generate
open Brooklyn.xcodeproj
```

In Xcode, select the `Canvas` scheme and Run to play the screen saver in a window.

Run `mise tasks` to list the development tasks.

- Follow [local testing](AGENTS.md#動作確認) to install locally or reset cached state.
- Follow the [maintenance policy](docs/保守方針.md) when updating Swift, Xcode, or macOS.
- Follow the [release workflow](docs/リリースフロー.md) for distribution.
- Architecture notes and design decisions are collected in [docs/README.md](docs/README.md) (Japanese).

## Acknowledgments

Brooklyn wouldn't exist without these amazing projects. Your Mac looks beautiful even during screen saver time.

- [Brooklyn by Pedro Carrasco](https://github.com/pedrommcarrasco/Brooklyn) The original Brooklyn screen saver. Truly legendary.
- [Apple's Brooklyn event (2018)](https://www.apple.com/newsroom/2018/10/highlights-from-apples-keynote-event/) It overlaps in my memory with the [Apple Shibuya reopening video](https://www.youtube.com/watch?v=30rXa448tGA) from the same time, and [ANIMAL HACK's Franny](https://open.spotify.com/track/31a06sRIW6qMMfONkhl9yR) keeps playing in my head. Full of memories. Deeply nostalgic.

## License

[MIT](LICENSE)
