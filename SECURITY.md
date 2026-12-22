# Security Policy / セキュリティポリシー

ff-legal-checker is a plugin that helps review Japanese IT contracts before signing. Because it handles contract documents that may contain confidential information, we treat vulnerabilities in it as a priority.

ff-legal-checker は、IT・システム開発の契約書を締結前に点検する plugin です。秘密情報を含みうる契約書を扱うため、本ツール自体の脆弱性は優先して対応します。

## Security maintainer / セキュリティ担当

| Role | Name | Contact |
| --- | --- | --- |
| Security maintainer | Futoshi Okazaki（岡崎 太）, CTO, FeelFlow Inc. | futoshi@feelflow.co.jp |

## Supported versions / サポート対象バージョン

Only the latest release on the main branch receives security fixes.

セキュリティ修正の対象は main ブランチの最新リリースのみです。

## Reporting a vulnerability / 脆弱性の報告

Please **do not open a public issue** for security problems, and never include real contract text or company names in a report.

セキュリティ上の問題は公開 Issue に**書かないで**ください。実際の契約書の文面や社名も、報告に含めないでください。

- **Preferred**: use GitHub [Private vulnerability reporting](https://github.com/feel-flow/ff-legal-checker/security/advisories/new) (Security tab → "Report a vulnerability").
  **推奨**: GitHub の Private vulnerability reporting（Security タブ →「Report a vulnerability」）
- **Alternative**: email the security maintainer above.
  **代替**: 上記のセキュリティ担当へメール

Please include the affected version, steps to reproduce, and the expected impact. Reports in English or Japanese are welcome.

影響を受けるバージョン、再現手順、想定される影響を添えてください。英語・日本語どちらでも受け付けます。

## What we consider in scope / 対象とする問題

- Instructions embedded in a contract or attachment that change the skill's behavior or exfiltrate data (prompt injection)
  契約書や添付ファイルに埋め込まれた指示によって、スキルの挙動が変わる、またはデータが持ち出される
- The skill sending contract text, company names, or personal data to an external service, for example through web search queries
  契約書の文面・社名・個人情報を、Web検索の検索語などで外部へ送る
- The skill writing files when the user has not asked for it, or outside the working directory
  頼まれていないのにファイルを書き込む、または作業フォルダーの外へ書き込む

Out of scope: mistakes in legal content (please open an issue without contract details), and vulnerabilities in the AI service you use.

対象外: 法律や資料の内容のまちがい（契約の中身を書かずに Issue でお知らせください）、お使いのAIサービス自体の脆弱性。

## Our response / 対応の目安

| Step | Target |
| --- | --- |
| Acknowledge receipt / 受領の連絡 | within 5 business days / 5 営業日以内 |
| Initial assessment / 初期評価 | within 14 business days / 14 営業日以内 |
| Fix and advisory / 修正とアドバイザリ公開 | coordinated with the reporter / 報告者と調整のうえ |

We publish fixes as GitHub Security Advisories and credit reporters unless they prefer to stay anonymous.

修正は GitHub Security Advisory として公開し、希望がない限り報告者をクレジットします。
