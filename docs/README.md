---
tags:
  - index
  - swift
  - macos
aliases:
  - Brooklyn docs
---

# ドキュメント一覧

Brooklyn の設計、macOS 固有の挙動、保守・リリース運用を 1 ノート 1 話題でまとめています。

- [アーキテクチャ](アーキテクチャ.md): ターゲット構成、レイヤー構成、ScreenSaver App Extension を選ぶ理由、Swift 6 Concurrency の方針
- [ScreenSaver App Extension の実挙動](ScreenSaver-App-Extensionの実挙動.md): pluginkit 登録、WallpaperAgent キャッシュ、ライフサイクル実測、設定シートの制約
- [アプリアイコンの切り替え](アプリアイコンの切り替え.md): `NSWorkspace.setIcon` によるアイコン変更の仕組み、見送った案、署名への影響
- [保守方針](保守方針.md): Swift・Xcode・macOS・mise の更新時期と進め方、実機確認項目、リリース番号の決め方
- [リリースフロー](リリースフロー.md): リリース CI のジョブ構成、runner 選定、Homebrew Cask 自動更新の実装方針
- [CI での Apple 署名](CIでのApple署名.md): Apple 純正 CLI による署名・公証フロー、1Password の鍵管理、鍵の更新手順
