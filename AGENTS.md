# Repository Guidelines

macOS スクリーンセーバー（Brooklyn）のリポジトリ。

## セットアップ

```sh
mise run setup
```

## ドキュメントの入口

設計判断・macOS 固有の注意点・保守・配布運用の一覧は [docs/README.md](docs/README.md) にある。

- コードを変更する前に [アーキテクチャ](docs/アーキテクチャ.md) と [ScreenSaver App Extension の注意点](docs/ScreenSaver-App-Extensionの注意点.md) を確認する。
- OS や開発環境の更新時は [保守方針](docs/保守方針.md) に従う。
- 配布や署名を触るときは [CI での Apple 署名](docs/CIでのApple署名.md) と [Homebrew Cask の自動更新](docs/Homebrew-Caskの自動更新.md) を確認する。

## 動作確認

| 確認対象 | 手順 |
| --- | --- |
| ウィンドウ内再生 | [開発環境の準備](README.ja.md#development)に従う |
| 実機 | `mise run install` で `/Applications` へ配置し、システム設定のスクリーンセーバー一覧から選ぶ |

- 一覧に出ない、または選んでも反映されないときは `mise run reset` を実行してからやり直す。

## Homebrew Cask の同名衝突

`homebrew/cask` に別プロジェクト（`pedrommcarrasco/Brooklyn`）の `brooklyn` があるため、`install`・`upgrade`・`info`・`uninstall` のすべてでフルトークンを使う。

```bash
brew upgrade --cask nozomiishii/tap/brooklyn   # 正
brew upgrade --cask brooklyn                   # 誤（別プロジェクトに置き換わる）
```
