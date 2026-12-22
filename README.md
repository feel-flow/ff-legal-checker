# ff-legal-checker

**契約書に「はい」と言う前に、もう一度だけ確かめる。**

IT・システム開発の契約書を、ClaudeなどのAIと対話しながら点検するプラグインです。法務の専任者がいない会社や、フリーランスの方のために作りました。IPAのモデル契約、取適法（旧・下請法）、フリーランス法、デジタル庁などのガイドラインと見比べて、あいまいな点・片方に重い点・抜けている点を、理由と修正案と出典つきで示します。

> **弁護士ではありません。** AIによるチェック補助です。契約してよいかの最終判断はできません。相手方とすでに争いになっている案件には使えません。弁護士による監修は受けていません。

たとえば「委託料は、甲が元請から入金を受けた後に支払う」という条項なら、**何が起きうるか・修正案・相手への説明・根拠**の4つを返します（[表示例](plugins/ff-legal-checker/README.md#何が返ってくるか)）。

## 使い始める

どなたでも無償で使えます（AIサービスの利用料は別です）。

**Claude デスクトップアプリ（Cowork）**:

1. 「カスタマイズ」から「プラグイン」の画面を開く
2. 「マーケットプレイスを追加」を選び、`feel-flow/ff-legal-checker` を入力する
3. 一覧に出た ff-legal-checker をインストールする

**Claude Code**:

```bash
claude plugin marketplace add feel-flow/ff-legal-checker
```

```bash
claude plugin install ff-legal-checker@ff-legal-checker
```

claude.ai と Codex CLI での入れ方は、[くわしい説明](plugins/ff-legal-checker/README.md#使い始める)をご覧ください。

## 使い方

**実物を渡す前に**: 相手方との秘密保持の約束や社内ルールで、AIサービスへの入力が制限されていないかを確かめてください。社名・氏名・金額は伏せて構いません。

契約書を渡して「この業務委託契約書をチェックして。うちは受注側です」のように話しかけてください。まずは[練習用の架空の契約書](plugins/ff-legal-checker/examples/sample-contract.md)で試せます。

点検の範囲、できないこと、契約書を渡す前の注意は [plugins/ff-legal-checker/README.md](plugins/ff-legal-checker/README.md) にまとめています。

## ご意見・まちがいの報告

- 資料の版が古い、説明がまちがっている、といったお知らせは Issue でお願いします。**契約書の中身や社名は書かないでください**
- 個別の契約についての相談には、Issue でもメールでもお答えできません。弁護士へご相談ください
- ソースの正本は株式会社フィールフロウの社内リポジトリにあり、ここへ一方向で同期しています。Pull Request はこのリポジトリでは受け付けていません
- セキュリティ上の問題は公開 Issue に書かず、[SECURITY.md](./SECURITY.md) の経路で報告してください

## ライセンス

Apache-2.0（[LICENSE](LICENSE)）

作成: 株式会社フィールフロウ（FeelFlow Inc.）
