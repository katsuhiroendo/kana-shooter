# Cloudflare Pages 運用

- 本番URLは [kana-shooter-4aq.pages.dev](https://kana-shooter-4aq.pages.dev/)。
- Pages プロジェクト名は `kana-shooter`、本番ブランチは `main`。無料枠の静的サイトとして Wrangler の Direct Upload で配信する。
- 初回公開のゲーム本体は Git コミット `25ee0ff`。GitHub はソースと設計資料の管理に使う。GitHub への push 後、本番への反映は下記コマンドで実行する。

## 本番を更新する

本番に出すコミットを確認し、Cloudflare の対象アカウントにログインした状態で、リポジトリルートから実行する。

```sh
release_commit=$(git rev-parse main)
release_dir=$(mktemp -d)
git archive "$release_commit" index.html style.css content.js locales.js game.js assets |
  tar -xf - -C "$release_dir"
npx wrangler pages deploy "$release_dir" --project-name kana-shooter --branch main --commit-hash "$release_commit"
```

公開対象はゲームの HTML・CSS・JavaScript と `assets/`。設計資料は GitHub の `doc/` で管理する。配信後は本番URLで言語切り替え、開始、4択・スペース発射、BGM、保存して再開を確認し、Cloudflare のデプロイ履歴でコミットを照合する。

Direct Upload プロジェクトを Git 連携へ切り替える場合は新しい Pages プロジェクトが必要。既存の本番URLを維持したまま自動化する場合は Direct Upload を CI から実行する方式を検討する。

[Cloudflare Pages の Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
