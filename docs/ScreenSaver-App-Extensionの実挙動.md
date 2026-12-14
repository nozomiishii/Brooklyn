---
tags:
  - macos
  - swift
aliases:
  - appex の実挙動
  - WallpaperAgent キャッシュ
  - 設定シートが閉じない
  - VRP err=-12852
---

# ScreenSaver App Extension の実挙動

`BrooklynExtension.appex` は macOS の `WallpaperAgent` から独立した sandboxed プロセスとして起動されます。フレームワークの契約どおりに動かない実挙動（macOS 26 実測）に対する前提と防御をまとめています。

```text
選択・起動      System Settings / WallpaperAgent
                     │  pluginkit の登録情報でモジュールを解決
                     ▼
プロセス        BrooklynExtension.appex (sandboxed)
                     │  Info.plist の ScreenSaverViewControllerClass
                     ▼
表示            BrooklynViewController → BrooklynView → LoopPlayer
```

## `pluginkit` への登録

一覧への表示と起動は `pluginkit` の登録に依存します。legacy の `ScreenSaverEngine` は appex を起動しません。

```text
ホストアプリ起動   ExtensionRegistrar.registerAndRefresh()
                     ├── 既存の登録が別パスを指していたら pluginkit -r で外す
                     ├── pluginkit -a <appex パス>
                     ├── pluginkit -e use -i dev.nozomiishii.brooklyn.extension
                     ├── 旧登録を外したときだけ killall WallpaperAgent（パスキャッシュを破棄）
                     └── refresh()
                           → 未登録なら 1 秒待って再確認（pkd が非同期に公開するため）
```

- `mise run install` も同じ登録をコマンドで行います。

## `WallpaperAgent` のキャッシュ

`WallpaperAgent` は解決済みモジュールパスと選択画面のサムネイルタイルをキャッシュします。

- 開発中に appex のパスやサムネイルが変わったときは、`mise run reset` で設定と表示キャッシュを消します。
  - 選択画面のタイルは appex から毎回読まれず、`$(getconf DARWIN_USER_CACHE_DIR)` 配下の `com.apple.wallpaper.extension.legacy/com.apple.wallpaper.legacy.thumbnails/` と `com.apple.wallpaper.agent/com.apple.wallpaper.view-model-cache/extension-com.apple.wallpaper.extension.legacy-screenSaver` に残り続けます。
- Homebrew Cask の更新は同じパスへの入れ替えになるため、古い解決キャッシュのまま起動して黒画面になることがあります。
  - `nozomiishii/homebrew-tap` の cask は `postflight_steps` で `WallpaperAgent` を再起動して防いでいます。

## ライフサイクル

`ScreenSaverView` の `startAnimation` / `stopAnimation` はフレームワークから確実には呼ばれないため、`BrooklynViewController` のライフサイクルで再生を駆動します。

```text
開始   viewDidAppear                          → startAnimation()（初回だけ player を構築）
停止   viewWillDisappear                      → stopAnimation()
       com.apple.screensaver.willstop 通知    → stopAnimation()
```

- 停止経路はどちらも `pause` だけを行い、player を破棄しません。
  - フレームワークはインスタンスを再利用するため、破棄すると次の開始で再生できなくなります。
- `BrooklynView` の `willstop` 通知購読は、`viewWillDisappear` が届かない環境向けの第 2 停止経路として残しています。
- principal class（`BrooklynExtension`）はプロセス内で複数回生成・破棄されるため、状態を持たせません。

## テストで維持する防御

変更時はユニットテストで回帰を確認します。

| 実挙動 | 防御 |
| --- | --- |
| `isPreview` は渡ってこない | 再生コードは `isPreview` で分岐せず、view controller は常に `false` を渡す |
| 表示されないインスタンスが生成されることがある | player を初回 `startAnimation` で遅延構築し、表示されないインスタンスで 75 本の `AVPlayerItem` を読み込むのを防ぐ |
| サイズ 0 のインスタンスが生成されることがある | `BrooklynView` が player 構築をスキップする |
| `AVQueuePlayer` はキューを使い切ると停止する | `LoopPlayer` が `AVPlayerItemDidPlayToEndTimeNotification` を監視し、終了アイテムを末尾へ再追加する（1 アイテムでも自動複製する） |
| 終了通知は `object: nil` でしか購読できない | 自分が所有するアイテムかを `ownedItems` で判定する。プロセス内に複数ディスプレイの player が同居するため、判定がないと互いのキューが膨らみ続ける |

## 設定シートの制約

システム設定の Options… で開く設定シートは ViewBridge のリモートシートとして動くため、通常の macOS ウィンドウと挙動が異なります。

- SwiftUI の `ConfigureSheet` は `NSHostingController` + `addChild` で `BrooklynConfigurationViewController` へ載せます。
  - `NSHostingView` 単体では ViewBridge のリモートシートで描画されません。
- シートを閉じる唯一の方法は private API の `configureSheetDidEnd` を呼ぶことです。
  - リモートシートでは `NSApp.keyWindow`・`sheetParent`・`presentingViewController` がすべて `nil` になり、Escape キーでも閉じません。
- 設定の保存先は `ScreenSaverDefaults` です。
  - appex の sandbox コンテナ（`~/Library/Containers/dev.nozomiishii.brooklyn.extension/Data/Library/Preferences/ByHost/`）へ書き込まれます。

## 仮想ディスプレイでの既知の現象

- Duet などの仮想ディスプレイでは、MediaToolbox がクリップ遷移のたびに `VRP err=-12852` を出し、そのディスプレイだけ描画が止まることがあります。
  - 再生自体は進み続けるため、ログ上のエラー継続が手掛かりになります。
