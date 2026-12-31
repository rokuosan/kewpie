# kewpie

kewpie は、ページを開いたときにアドレスバーの URL から不要なクエリパラメータを削除する Chrome 拡張です。名前は Query Parameter の頭文字「QP」に由来します。

初期設定では `utm_` で始まるパラメータを削除します。

```text
https://example.com/search?q=coffee&utm_source=newsletter&utm_medium=email#results
→ https://example.com/search?q=coffee#results
```

## Chrome に読み込む

このリポジトリを手元に保存し、ルートで次のコマンドを実行します。Bun と Node.js のバージョンは `mise.toml` に記載しています。

```sh
bun install --frozen-lockfile
bun run build
```

1. `chrome://extensions/` で「デベロッパー モード」を有効にします。
2. 「パッケージ化されていない拡張機能を読み込む」で **`extension/`** を選択します。
3. 新しいタブで `https://example.com/?utm_source=test&id=42` を開き、`?id=42` だけが残ることを確認します。

## 削除ルール

拡張機能メニューから kewpie を開き、正規表現を1行に1つ入力して「保存」を押します。変更は次に開くページから適用されます。

```regex
^utm_
^fbclid$
^gclid$
```

- デコードしたパラメータ名がどれかの式にマッチすると、値にかかわらず同名のパラメータをすべて削除します。フラグメント（`#` 以降）は対象外です。
- JavaScript の正規表現（`u` フラグ、大文字・小文字を区別）を使います。`/` で囲まず、完全一致には `^` と `$` を付けます。
- 空行は無視します。すべて消して保存すると削除を停止します。「初期値に戻す」を押した後も保存が必要です。

## 動作範囲とプライバシー

HTTP/HTTPS のページで自動実行するため、各サイトへのアクセスが必要です。ルールは `chrome.storage.local` に保存し、拡張から外部にデータを送信しません。

最初のリクエストには元の URL が送信されます。その後、`history.replaceState` で再読み込みや履歴の追加をせずに URL を変更します。トラッキング通信を防ぐ機能ではありません。ページ内での URL 変更は監視しません。

サイトが必要とするパラメータを削除すると、ページの動作やリンクの共有に影響することがあります。その場合はルールを修正し、元の URL を開き直してください。

## 開発

`src/` の TypeScript を変更したら、`bun run build` で `extension/` の JavaScript を再生成します。`chrome://extensions/` で kewpie を再読み込みしてから、対象ページを開き直してください。

- `bun run typecheck`：tsrs で拡張機能とテストを別々に型検査します。
- `bun run test`：ビルドしたコンテンツスクリプトを Node.js のテストランナーで検証します。
- `bun run fmt`：Vite+ の Oxfmt でコードを整形します。
- `bun run check`：整形チェック、Oxlint、型検査、ビルド、テストを順に実行します。

## ライセンス

[MIT License](LICENSE)
