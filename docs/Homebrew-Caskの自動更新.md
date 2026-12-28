---
tags:
  - github-actions
  - macos
  - homebrew
aliases:
  - release
  - homebrew-update
  - brew bump-cask-pr
  - mislav/bump-homebrew-formula-action
---

# Homebrew Cask の自動更新

[`.github/workflows/release.yaml`](../.github/workflows/release.yaml) の `homebrew-update` ジョブで、`nozomiishii/homebrew-tap` の Cask を更新する方式と runner 選定の理由をまとめています。

## runner の選定

- `homebrew-update` には `brew` が最初から入っている GitHub-hosted の macOS runner を使っています。
- Linux runner と `Homebrew/actions/setup-homebrew` の組み合わせは見送っています。
  - `Homebrew/actions` は monorepo で個別 tag が無く、コミットハッシュで固定しても zizmor の `stale-action-refs` 警告が消えないためです。

## 更新方式の設計

`brew bump-cask-pr --write-only` で Cask ファイルの書き換えと検証だけを任せ、mise 用の `api/cask/brooklyn.json` を再生成して同じコミットに含めたうえで、自前の `git` / `gh` コマンドで PR を作っています。

- PR 作成後にタイトル変更や追加コミットをすると CI が二重に走るため、最初から Conventional Commits のタイトルと Release PR リンクを付けて PR を作っています。
- 自動マージは `nozomiishii/homebrew-tap` 側の `allow_auto_merge` 設定に依存しています。

## 見送った案

| 案 | 見送った理由 |
| --- | --- |
| Renovate に任せる | `homebrew` manager は Formula のみ対応で Cask 非対応（[renovate#32965](https://github.com/renovatebot/renovate/discussions/32965)）。`postUpgradeTasks` での `sha256` 再計算は Mend Cloud で使えないため |
| `mislav/bump-homebrew-formula-action` | 保護ブランチに対して `create-pullrequest: false` だと孤立ブランチだけ作ってエラーにならず放置されるため |
| `brew bump-cask-pr` にそのまま PR 作成させる | PR タイトルが Conventional Commits にならず、`api/cask/brooklyn.json` を同じコミットに含められないため |
