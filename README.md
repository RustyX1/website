# rustyteX website

Public static website for [rustyteX](https://github.com/mouradbenabdallah/rustyteX).

All application binaries and plugin packages stay on GitHub Releases. This repository only holds the static website files and the reviewed plugin catalog index — no build step, no external font requests, and no tracking.

## What is included

- **Welcome page (`/`):** Overview of rustyteX, measured compile-speed comparison, interactive workflow tabs, and OS-aware download links for Windows, Linux, and macOS (experimental).
- **Plugins catalog (`/plugins/`):** Lists reviewed plugins hosted in individual public repositories under [RustyX1](https://github.com/RustyX1), linking directly to each repository's GitHub Release `.zip` with SHA-256 digests (`catalog.txt`, `plugins.json`, `SHA256SUMS.txt`).
- **Not-found page (`404.html`):** Links back to `/` and `/plugins/`.

## Structure

```text
index.html             Welcome page
plugins/index.html     Reviewed plugin catalog page
plugins/catalog.txt    Plain-text catalog feed consumed by rustyteX
plugins/plugins.json   JSON catalog metadata
plugins/SHA256SUMS.txt Checksums for all published release packages
404.html               Custom not-found page
assets/styles.css      Stylesheet (light and dark themes, responsive layout)
assets/site.js         Theme switch, accessible tabs, copy buttons, OS download detection
assets/rustytex.svg    App logo
assets/fonts/          Self-hosted Inter and JetBrains Mono fonts from rustyteX
assets/docs/           Light and dark screenshots copied from rustyteX/docs
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Contributing

Please send all changes as pull requests against `main`. Plugins and templates are reviewed in their own repositories under [RustyX1](https://github.com/RustyX1) before appearing in the catalog (see [mouradbenabdallah/rustyteX#23](https://github.com/mouradbenabdallah/rustyteX/issues/23)).

## License

[MIT](LICENSE)
