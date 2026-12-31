# kewpie

kewpie is a Chrome extension that removes unwanted query parameters from the address bar when a page loads. The name comes from the initials of **Q**uery **P**arameter, pronounced “kewpie.”

By default, kewpie removes every parameter whose name starts with `utm_`:

```text
https://example.com/search?q=coffee&utm_source=newsletter&utm_medium=email#results
→ https://example.com/search?q=coffee#results
```

**The initial request still includes the original query parameters.** kewpie cleans up links for copying and sharing. It does not block tracking requests.

## Install locally

Clone the repository and use the Bun and Node.js versions listed in [`mise.toml`](mise.toml). From the repository root, run:

```sh
bun install --frozen-lockfile
bun run build
```

1. Open `chrome://extensions/` and turn on **Developer mode**.
2. Click **Load unpacked** and select the **`extension/`** directory.
3. Open `https://example.com/?utm_source=test&id=42` in a new tab. Only `?id=42` should remain in the address bar.

## Configure rules

Open kewpie from Chrome’s extensions menu, enter one regular expression per line, and click **Save**. Changes apply on the next page load.

```regex
^utm_
^fbclid$
^gclid$
```

- Rules match decoded parameter names, not values. If a name matches any rule, kewpie removes every occurrence and leaves the fragment (`#...`) intact.
- Patterns are case-sensitive JavaScript regular expressions with the `u` flag. Omit the surrounding slashes. Use `^` and `$` for an exact match.
- Blank lines are ignored. Clear all rules and save to disable removal. To restore the original rule, click **Restore defaults**, then **Save**.

Removing a parameter that a site needs can break a page or a shared link. If that happens, adjust your rules and reopen the original URL.

## Permissions and privacy

kewpie needs access to HTTP and HTTPS pages to run automatically. It stores rules in `chrome.storage.local` and sends no data to external services.

It uses `history.replaceState` to update the address bar without reloading the page or adding a history entry. It does not monitor later URL changes within the same page.

## Development

After editing TypeScript in `src/`, run `bun run build` to regenerate the JavaScript in `extension/`. Reload kewpie at `chrome://extensions/`, then refresh the page you’re testing.

| Command | Purpose |
| --- | --- |
| `bun run typecheck` | Check the extension and tests separately with tsrs. |
| `bun run test` | Build and test the bundled content script with Node.js. |
| `bun run fmt` | Format the source and tests with Oxfmt. |
| `bun run check` | Run the same checks as CI: formatting, linting, type checking, build, and tests. |

Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

## License

[MIT](LICENSE)
