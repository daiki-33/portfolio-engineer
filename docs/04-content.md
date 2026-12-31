# コンテンツ・日英・SEO

## 置き場所
コンテンツはGitで管理し、更新はビルドとデプロイで反映する。

```text
frontend/
  content/
    projects/<slug>/{ja,en}.mdx
    blog/<slug>/{ja,en}.mdx    # P1
    profile/{ja,en}.json
  messages/{ja,en}.json        # UI文言
```

## Projectのメタデータ
| 属性 | 内容 |
|---|---|
| slug | 日英共通 |
| title / summary | 各言語 |
| kind | client-work / personal-project / experiment |
| status | draft / published / planned |
| publishedAt | ISO日付 |
| tech / role / results | 使用技術、役割、成果。数値は根拠があるものだけ |
| links / image | 公開してよいものだけ |

frontmatterはビルド時にZodで検証する。draftは出力しない。顧客名、ロゴ、数値は掲載許可を取ったものだけ載せる。

## 日英
- `/` は `/ja` へリダイレクトする。不正なlocaleは404。
- UI文言は next-intl で管理する。翻訳がない記事は、その言語では出さない。

## SEO
- title、description、OG画像、canonical、hreflang、sitemap、robots。
- 本番以外は noindex。
