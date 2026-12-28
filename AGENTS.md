# Repository Guidelines

macOS スクリーンセーバー（Brooklyn）のリポジトリ。

## セットアップ

```sh
mise run setup
```

## ドキュメントの入口

設計判断・macOS 固有の注意点・保守・配布運用の一覧は [docs/README.md](docs/README.md) にある。作業内容に該当するドキュメントを先に確認する。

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
