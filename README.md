# rustyteX website

Public static website for [rustyteX](https://github.com/mouradbenabdallah/rustyteX).

All application binaries stay on [GitHub Releases](https://github.com/mouradbenabdallah/rustyteX/releases/latest). This repository only holds the static website files — no build step, no external font requests, and no tracking.

## What is included (Step 1)

- **Welcome page (`/`):** Overview of rustyteX, measured compile-speed comparison, interactive workflow tabs, and OS-aware download links for Windows, Linux, and macOS (experimental).
- **Plugins page (`/plugins/`):** Intentionally empty until reviewed templates, dictionaries, and Word (`.docx`) export are added in follow-up pull requests (see [mouradbenabdallah/rustyteX#23](https://github.com/mouradbenabdallah/rustyteX/issues/23)).
- **Not-found page (`404.html`):** Links back to `/` and `/plugins/`.

## Structure

```text
index.html          Welcome page
plugins/index.html  Plugins page (empty in Step 1)
404.html            Custom not-found page
assets/styles.css   Stylesheet (light and dark themes, responsive layout)
assets/site.js      Theme switch, accessible tabs, copy buttons, OS download detection
assets/rustytex.svg App logo
assets/fonts/       Self-hosted Inter and JetBrains Mono fonts from rustyteX
assets/docs/        Light and dark screenshots copied from rustyteX/docs
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Contributing

Please send all changes as pull requests against `main`.

## License

[MIT](LICENSE)
