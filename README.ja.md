# Brooklyn

[English](./README.md) | 日本語

<br>
<div align="center">
  <img src="demo/demo.gif" alt="Brooklyn" width="600" />
</div>
<br>

[Apple の 2018 年 Brooklyn イベント](https://www.apple.com/newsroom/2018/10/highlights-from-apples-keynote-event/)にインスパイアされた macOS スクリーンセーバー。75 種類の美しい Apple ロゴアニメーションが画面でループし続けます。

[Pedro Carrasco のオリジナル Brooklyn](https://github.com/pedrommcarrasco/Brooklyn) を Swift 6 / macOS / Apple Silicon 向けに再実装したものです。

## Requirements

- macOS：最低対応バージョンは[プロジェクト設定](project.yaml)を参照
- Apple Silicon (arm64)

## Install

mise または Homebrew のどちらかを選んでインストールします。

### mise

mise 2026.8 以降が必要です。

```sh
mise bootstrap packages use -g brew-cask:nozomiishii/tap/brooklyn
```

<details>
<summary>Homebrew を使う場合</summary>

```sh
brew install nozomiishii/tap/brooklyn
```

</details>

### スクリーンセーバーの登録

どちらの方法で入れた場合も、Brooklyn アプリを一度起動するとスクリーンセーバー extension が登録されます。

```
システム設定 > 壁紙 > スクリーンセーバ > Brooklyn
```

## Uninstall

### Homebrew

```sh
brew uninstall nozomiishii/tap/brooklyn
```

### mise

`~/.config/mise/config.toml` からエントリを削除してから実行します。

```sh
mise bootstrap packages prune --manager brew-cask
```

prune は Brooklyn だけでなく、設定から外れた mise 管理の cask すべてを削除対象にします。

## Customization

### スクリーンセーバー

```
システム設定 > 壁紙 > スクリーンセーバ > Brooklyn > Options…
```

- Customize OFF（デフォルト）: オリジナルの Apple ロゴアニメーションを最初に再生したあと、残りの 74 種をシャッフルして無限ループします
- Customize ON: お気に入りのアニメーションを選んで、ループ回数やシャッフル順を設定できます

### アプリアイコン

```
Brooklyn.app > App Icon
```

- Brooklyn（デフォルト）

  <img src="demo/app-icon-brooklyn.png" alt="" width="128" />

- Classic

  <img src="demo/app-icon-classic.png" alt="" width="128" />

選んだアイコンはアプリを終了しても残ります。起動中のアプリの Dock アイコンだけは、次の起動から切り替わります。

## Development

- [CI](.github/workflows/ci.yaml) と同じ版の Xcode を用意して選択します。
- [公式の導入手順](https://mise.jdx.dev/getting-started.html)に従って mise をインストールします。
- [本体の自動更新](https://mise.jdx.dev/configuration/settings.html#self-update-auto)を各自のグローバル設定で有効にします。
- リポジトリのルートで、開発用ツールと Xcode プロジェクトを準備します。

```sh
mise install --locked
mise run generate
open Brooklyn.xcodeproj
```

Xcode で `Canvas` scheme を選び、Run するとウィンドウ内で再生できます。

開発タスクの一覧は `mise tasks` で確認できます。

- 実機への配置・キャッシュのリセットは [動作確認](AGENTS.md#動作確認)に従います。
- Swift・Xcode・macOS の更新は [保守方針](docs/保守方針.md)に従います。
- 配布は [リリースフロー](docs/リリースフロー.md)に従います。
- アーキテクチャや設計判断の一覧は [docs/README.md](docs/README.md) にまとめています。

## 謝辞

Brooklyn はこれらの素晴らしいプロジェクトなしには存在しませんでした。Screen Saver中のMacも美しいです。

- [Brooklyn by Pedro Carrasco](https://github.com/pedrommcarrasco/Brooklyn) オリジナルの Brooklyn スクリーンセーバー。伝説的です。
- [Apple の Brooklyn イベント (2018)](https://www.apple.com/newsroom/2018/10/highlights-from-apples-keynote-event/) 同時期にあった[Apple 渋谷のリニューアルオープンビデオ](https://www.youtube.com/watch?v=30rXa448tGA)とも重なって[ANIMAL HACKさんのFranny](https://open.spotify.com/track/31a06sRIW6qMMfONkhl9yR)がずっと脳内再生されてます。思い出深いです。しみじみです。

## License

[MIT](LICENSE)
