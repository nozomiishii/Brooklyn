# Repository Guidelines

Swift 6・ScreenSaver App Extension で実装した macOS スクリーンセーバー（`Brooklyn.app`）。

## ドキュメントの入口

設計・macOS 実挙動・保守・リリース運用の全体マップは [docs/README.md](docs/README.md) にある。

- コードを変更する前に [アーキテクチャ](docs/アーキテクチャ.md) と [ScreenSaver App Extension の実挙動](docs/ScreenSaver-App-Extensionの実挙動.md) を確認する。
- Swift・Xcode・macOS の更新時は [保守方針](docs/保守方針.md) に従う。
- 配布・署名・Homebrew Cask 更新を触るときは [リリースフロー](docs/リリースフロー.md) と [CI での Apple 署名](docs/CIでのApple署名.md) を確認する。

## 動作確認

| 手段 | 手順 |
| --- | --- |
| Canvas ターゲット | [開発環境の準備](README.ja.md#development)に従い、ウィンドウ内で再生する |
| 実機 | `mise run install` で `/Applications` へ配置し、システム設定のスクリーンセーバー一覧から選ぶ |

- 一覧に出ない、または選んでも反映されないときは `mise run reset` を先に実行する（`WallpaperAgent` のパス・タイルキャッシュを消すため）。

## 変更時の注意点

- `BrooklynExtension/PrivateHeaders/ScreenSaverPrivate.h` の private API に依存しているため、macOS 更新時は実機ホストで動作確認する。
- appex 固有の防御（[テストで維持する防御](docs/ScreenSaver-App-Extensionの実挙動.md#テストで維持する防御)）や [設定シートの制約](docs/ScreenSaver-App-Extensionの実挙動.md#設定シートの制約) に関わる箇所を変更するときは、ユニットテストで回帰を確認する。

## Homebrew cask の同名衝突

`homebrew/cask` に別プロジェクト（`pedrommcarrasco/Brooklyn`）の `brooklyn` があるため、`install`・`upgrade`・`info`・`uninstall` のすべてでフルトークンを使う。

```bash
brew upgrade --cask nozomiishii/tap/brooklyn   # 正
brew upgrade --cask brooklyn                   # 誤（別プロジェクトに置き換わる）
```
