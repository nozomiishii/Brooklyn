---
tags:
  - index
  - swift
  - macos
aliases:
  - Brooklyn docs
---

# ドキュメント一覧

Brooklyn の設計判断や macOS 固有の注意点、保守・配布運用をまとめています。

- [アーキテクチャ](アーキテクチャ.md): `.saver` ではなくアプリ + ScreenSaver App Extension 構成を選んでいる理由と注意点
- [ScreenSaver App Extension の注意点](ScreenSaver-App-Extensionの注意点.md): キャッシュ・登録・ライフサイクル・複数画面・設定シート・仮想ディスプレイでのハマりどころ
- [アプリアイコンの切り替え](アプリアイコンの切り替え.md): `NSWorkspace.setIcon` でアイコンを切り替える理由と署名への注意点
- [保守方針](保守方針.md): Xcode・macOS 更新時の実機確認項目とバージョン番号の決め方
- [CI での Apple 署名](CIでのApple署名.md): Apple 純正 CLI を直接呼び出す理由、1Password の鍵の隔離、鍵の更新手順
- [Homebrew Cask の自動更新](Homebrew-Caskの自動更新.md): `homebrew-update` の runner 選定と更新方式の判断理由
