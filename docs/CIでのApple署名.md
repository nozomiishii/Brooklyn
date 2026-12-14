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
notarytool submit    ditto で固めた提出用 zip を提出（Accepted 以外は log 出力して fail）
      ▼
stapler staple       公証チケットをバンドルへ貼付・validate
      ▼
ditto                staple 済みバンドルから配布用 Brooklyn.app.zip を作り直す
```

## なぜ Apple 純正 CLI を手書きしているか

署名鍵を扱う工程は最もセンシティブであり、サードパーティ依存をゼロにして監査対象を workflow 内の bash だけに閉じるためです。

- Apple は GitHub Actions 向けの公式署名ツールを提供しておらず、中身は [GitHub 公式の Xcode 署名手順](https://docs.github.com/ja/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications) に準拠しています。
- 公式手順から次の 4 点を変えています。
  - キーチェーンパスワードは secret にせず `openssl rand` で実行ごとに生成します（ジョブ内だけの使い捨て値のため）。
  - Developer ID 直接配布では使わない provisioning profile のステップを省いています。
  - `.p12` ファイルは import 直後に削除します。
  - 一時キーチェーンと鍵ファイルの cleanup は、防御的に `if: always()` で常に実行します。

### 署名の詳細

- `codesign` は公証の必須要件である `--force --options runtime --timestamp` で呼びます。
- `--force` は既存の entitlements を落とすため、`BrooklynExtension.appex` には `--entitlements BrooklynExtension/BrooklynExtension.entitlements` を渡し直します（ホストアプリ側は entitlements なし）。
- 署名 identity は一時キーチェーンから自動検出し、1Password には identity 文字列を持ちません。
- 提出用 zip は使い捨てにし、配布物（`Brooklyn.app.zip`）は staple 済みバンドルから作り直します。

### 見送った案

| 案 | 見送った理由 |
| --- | --- |
| コミュニティ Action（`Apple-Actions/import-codesign-certs` 等） | 名前に反して Apple 非公式の unverified org であり、署名鍵を第三者 Action へ渡したくないため |
| OSS 再実装 `rcodesign` | キーチェーン不要で Linux でも動くものの、2024-11 を最後にリリースが止まっているため |

### 注意点

- キーチェーン作成や `set-key-partition-list` などのボイラープレートを自前で保守する必要があります。

## 1Password `apple-developer` vault の鍵構成

Apple の署名鍵は共有の `nozomiishii-ci` vault ではなく専用 vault `apple-developer` に隔離し、Brooklyn 用の service account だけから読めるようにしています。

| item | フィールド | 内容 |
| --- | --- | --- |
| `developer-id` | `certificate-p12` | Developer ID Application 証明書 + 秘密鍵の `.p12` を base64 化した文字列 |
| `developer-id` | `p12-password` | `.p12` エクスポート時に設定したパスワード |
| `app-store-connect` | `key-id` | App Store Connect API キーの Key ID |
| `app-store-connect` | `issuer-id` | App Store Connect API の Issuer ID |
| `app-store-connect` | `private-key` | API キー `.p8` を base64 化した文字列（PEM の改行欠落を防ぐため） |

- 鍵が漏れた・漏れた疑いがある場合は、`apple-developer` vault の全アイテムをローテーションします。
- 1Password の service account は作成後に vault の追加や権限変更ができないため（[1Password 公式](https://www.1password.dev/service-accounts/manage-service-accounts/)）、参照 vault を増やすときは service account を作り直して `OP_SERVICE_ACCOUNT_TOKEN` を差し替えます。

## 鍵の更新

- Developer ID Application 証明書の有効期限は 5 年です。
  - 期限切れ時は Xcode の Settings → Accounts → Manage Certificates で再作成し、Keychain Access から `.p12` を書き出して `certificate-p12` と `p12-password` を更新します（identity 文字列の登録は不要）。
  - 公証済みの既存配布物は証明書が失効しても有効なままです（staple されたチケットで検証されるため）。
- App Store Connect API キーに期限はありませんが、revoke した場合は `app-store-connect` item の `key-id` と `private-key` を差し替えます。

## 見直しのタイミング

- Apple が公式の CI 署名ツールを提供したら置き換えを検討します（[追跡 issue #140](https://github.com/nozomiishii/Brooklyn/issues/140)）。
