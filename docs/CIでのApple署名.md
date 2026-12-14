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

[リリースフロー](リリースフロー.md) の `upload-assets` ジョブでは、サードパーティ製 Action を使わず Apple 純正 CLI（`security`・`codesign`・`notarytool`・`stapler`）を手書きして Developer ID 署名と公証を行います。ローカルビルド（`mise run build` / `mise run install`）は ad-hoc 署名のままです。

```text
security import      .p12 を一時キーチェーンへ取り込む（job 末尾の cleanup で削除）
      ▼
codesign             inside-out に署名（先に BrooklynExtension.appex、次に Brooklyn.app）
      ▼
codesign --verify    --deep --strict でネスト込み検証（app-sandbox 欠落で fail）
      ▼
notarytool submit    提出用 zip を提出（Accepted 以外は log 出力して fail）
      ▼
stapler staple       公証チケットをバンドルへ貼付・validate
      ▼
ditto                staple 済みバンドルから配布用 Brooklyn.app.zip を作り直す
```

## なぜ Apple 純正 CLI を手書きしているか

署名鍵を扱う工程は最もセンシティブであり、サードパーティ依存をゼロにして監査対象を workflow 内の bash だけに閉じるためです。

- 中身は [GitHub 公式の Xcode 署名手順](https://docs.github.com/ja/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications) に準拠し、キーチェーンパスワードを `openssl rand` で毎回生成する点・provisioning profile 工程を省く点・一時キーチェーンを `if: always()` で必ず破棄する点だけを調整しています。

### 見送った案

| 案 | 見送った理由 |
| --- | --- |
| コミュニティ Action（`Apple-Actions/import-codesign-certs` 等） | 名前に反して Apple 非公式の unverified org であり、署名鍵を第三者 Action へ渡したくないため |
| OSS 再実装 `rcodesign` | キーチェーン不要で Linux でも動くものの、2024-11 を最後にリリースが止まっているため |

### 注意点

- キーチェーン作成や `set-key-partition-list` などのボイラープレートを自前で保守する必要があります。

## 1Password `apple-developer` vault の鍵構成

Apple の署名鍵は共有の `nozomiishii-ci` vault ではなく専用 vault `apple-developer` に隔離し、Brooklyn 用の service account だけから読めるようにしています（参照パスは [release.yaml](../.github/workflows/release.yaml) を参照）。

- `.p12` と `.p8` は 1Password フィールド経由で PEM の改行が欠落するのを防ぐため、base64 文字列で保存しています。
- 署名 identity は一時キーチェーンから自動検出するため、1Password には保存しません。

## 鍵の更新

- Developer ID Application 証明書の有効期限は 5 年です。
  - 期限切れ時は Xcode の Settings → Accounts → Manage Certificates で再作成し、Keychain Access から `.p12` を書き出して `certificate-p12` と `p12-password` を更新します。
  - 公証済みの既存配布物は証明書が失効しても有効なままです（staple されたチケットで検証されるため）。
- App Store Connect API キーを revoke した場合は、`app-store-connect` item の `key-id` と `private-key` を差し替えます。

## 見直しのタイミング

- Apple が公式の CI 署名ツールを提供したら置き換えを検討します（[追跡 issue #140](https://github.com/nozomiishii/Brooklyn/issues/140)）。
