# コンテンツ・多言語・SEO

## 格納方針
MVPはGit管理のローカルMDXと型付きメタデータ。管理画面・DBにプロフィールを保存しない。公開コンテンツだけをビルドに含める。

```text
content/
  projects/
    example-slug/
      ja.mdx
      en.mdx
  blog/                 # P1
    example-slug/
      ja.mdx
      en.mdx
  profile/
    ja.json
    en.json
apps/web/messages/{ja,en}.json
```

## Projectメタデータ
| 属性 | 型・制約 |
|---|---|
| slug | kebab-case、一意、日英共通 |
| title / summary | 文字列、各言語に必須 |
| kind | client-work / personal-project / experiment |
| status | draft / published / planned |
| publishedAt / updatedAt | ISO日付 |
| tech | 管理された技術ID配列 |
| role / scope / constraints | 本人確認済み |
| results | 実測根拠と測定条件。未測定なら未測定 |
| links | 公開可能なURLのみ |
| image | S3/ローカル静的、altと利用権を明示 |
| architecture | 安全な公開図。内部情報を除外 |

Zodでfrontmatterと必須項目をbuild時検証。両言語のpublishedレコードの整合性、重複slug、技術参照、公開状態、リンク切れを検査。draft・未承認の顧客情報を静的出力しない。MDXはリポジトリ内の信頼された作者だけ、ユーザー入力をMDX評価しない。

## i18n
- / は /ja にリダイレクト（初期仕様。自動判定の複雑化は不要）。/ja と /en が明示URL。
- next-intlでUI辞書、文字列はキー化。言語切替は共通slugの同ページ。翻訳がない公開予定記事は公開しないか、明示の一覧へ戻す。
- localeを許可リスト検証して不正値は404。lang属性、日付・数字のIntl、ページ毎のmetadataを設定。
- 原文と翻訳の意味を揃え、技術用語は必要に応じ英語表記を併記。

## SEO
- title, description, OG画像, Twitter card, canonical、相互hreflang ja/en、x-default、sitemap。
- 本番のみindex可。stagingは認証制限を基本にし、noindex/robotsも設定する（robotsだけはアクセス制限ではない）。
- Personなどの構造化データは本人確認済みの公開属性に限定。URLと公開ドメインを確定してから生成。
- 3Dに依存しない本文、見出し、内部リンク。画像posterにサイズ、alt、優先付け。
- URL/個人名・公開メール・実績・ロゴ利用許可をレビュー。第三者の顧客情報を無断公開しない。
