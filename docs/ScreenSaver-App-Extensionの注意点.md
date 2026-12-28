---
tags:
  - macos
  - swift
aliases:
  - appex の注意点
  - WallpaperAgent キャッシュ
  - 設定シートが閉じない
  - VRP err=-12852
---

# ScreenSaver App Extension の注意点

macOS の ScreenSaver App Extension には、仕様どおりに動かないクセがいくつかあります。macOS 26 実機で確認したハマりどころと対策の理由をまとめています。

## `WallpaperAgent` のキャッシュ

`WallpaperAgent` は extension のパスと選択画面の表示キャッシュを保持し続けます。

- アプリを同じパスへ上書き更新しただけではキャッシュが消えず、古い参照のまま起動して黒画面になることがあります。
  - Homebrew Cask の更新時は `nozomiishii/homebrew-tap` 側の `postflight_steps` で `WallpaperAgent` を再起動して防いでいます。
- 開発中にパスやサムネイルが変わったときは、`mise run reset` でキャッシュを消します。削除対象パスは [mise.toml](../mise.toml) を参照してください。

## `pluginkit` での登録

一覧への表示には `pluginkit` での登録と `use` への有効化が必要です。旧来の `ScreenSaverEngine` は App Extension を起動しません。

- 登録直後は `pkd` への反映が少し遅れることがあるため、`ExtensionRegistrar` は未登録なら 1 秒待って再確認しています。

## ビューのライフサイクル

macOS から `ScreenSaverView` の `startAnimation` / `stopAnimation` が確実に呼ばれないため、`BrooklynViewController` の `viewDidAppear` / `viewWillDisappear` で再生を制御しています。念のため `com.apple.screensaver.willstop` 通知も購読しています。

- ビューが再利用されるため、停止時は `tearDown` せず `pause` だけを行い、停止のたびに player を作り直さないようにしています。
- 画面に表示されないインスタンスやサイズ 0 のインスタンスが作られることがあります。
  - 初回再生時まで player を作らず、サイズ 0 のときは構築をスキップして不要な動画読み込みを防いでいます。
- App Extension の `loadView()` には `frame` も `isPreview` も渡されないため、プレビュー判定で分岐しません。
- `BrooklynExtension`（principal class）はプロセス内で何度も作り直されるため、状態を持たせません。

## 複数ディスプレイでの再生

同じプロセス内に複数ディスプレイの player が同居し、`AVPlayerItemDidPlayToEndTimeNotification` はすべての player へ届きます。

- `LoopPlayer` は自分の管理するアイテム（`ownedItems`）だけを再追加し、別画面の通知でキューが膨らむのを防いでいます。

## 設定シート（ViewBridge）

システム設定の Options から開く設定シートは別プロセスのリモートシートとして動くため、通常のウィンドウと挙動が異なります。

- SwiftUI の設定画面は `NSHostingController` を `addChild` し、その view を空の `NSView` の中に貼って表示します。
  - `NSHostingView` をそのまま置く形や、`hosting.view` を直接 `self.view` に代入する形では真っ白になります。
- シートを閉じるには非公開 API の `configureSheetDidEnd` を呼ぶ必要があります。
  - リモートシートでは `NSApp.keyWindow`・`sheetParent`・`presentingViewController` がすべて `nil` になり、Escape キーでも閉じません。

## 仮想ディスプレイでの描画停止

Duet などの仮想ディスプレイでは、動画の切り替わり時に MediaToolbox が `VRP err=-12852` を出して、その画面だけ描画が止まることがあります。

- 再生自体は裏で進み続けるため、Brooklyn 側の不具合か仮想ディスプレイ側の問題かはログのエラーで切り分けます。
