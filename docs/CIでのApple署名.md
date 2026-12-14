---
tags:
  - github-actions
  - macos
  - security
aliases:
  - Apple 署名
  - Developer ID 署名
  - 公証
  - notarytool
  - apple-developer vault
---

# CI での Apple 署名

[`.github/workflows/release.yaml`](../.github/workflows/release.yaml) の Developer ID 署名と公証は、サードパーティ製 Action を使わず Apple 純正 CLI（`security`・`codesign`・`notarytool`・`stapler`）を直接呼び出しています。

## なぜ Apple 純正 CLI を直接呼び出しているか

署名鍵を第三者の Action に渡さず、処理の中身を workflow 内のスクリプトだけで確認できるようにするためです。

- 手順は [GitHub 公式の Xcode 署名ガイド](https://docs.github.com/ja/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications) に沿いつつ、次の 2 点を変えています。
  - 一時キーチェーンのパスワードは secret にせず、実行ごとに `openssl rand` で生成しています。
  - Developer ID 直接配布では不要な provisioning profile の工程を省いています。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| コミュニティ Action（`Apple-Actions/import-codesign-certs` など） | 名前に反して Apple 非公式の org であり、署名鍵を渡したくないため |
| OSS 再実装 `rcodesign` | キーチェーン不要で Linux でも動くものの、2024-11 以降リリースが止まっているため |

## 1Password `apple-developer` vault の鍵管理

Apple の署名鍵は共有の `nozomiishii-ci` vault ではなく専用 vault `apple-developer` に分け、Brooklyn 用の service account だけから読めるようにしています。

- `.p12` はバイナリのため、`.p8` は 1Password フィールド経由で PEM の改行が欠落するのを防ぐため、どちらも base64 文字列で保存しています。
- 署名 identity は一時キーチェーンから自動検出するため、1Password には保存していません。

## 鍵の更新

- Developer ID Application 証明書の有効期限は 5 年です。
  - 期限が切れたら Xcode > Settings > Accounts > Manage Certificates で作り直し、Keychain Access から `.p12` を書き出して `developer-id` の `certificate-p12` と `p12-password` を更新します。
  - 公証済みの既存配布物は証明書の期限切れ後も有効なままです（公証チケットがバンドルに貼られているため）。
- App Store Connect API キーを無効化した場合は、`app-store-connect` の `key-id` と `private-key` を差し替えます。

## 見直しのタイミング

- Apple が公式の CI 署名ツールを提供したら置き換えを検討します（[追跡 issue #140](https://github.com/nozomiishii/Brooklyn/issues/140)）。
