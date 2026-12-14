# Rich Tooltip

[![CI](https://github.com/rfatideh/confluence-rich-tooltip/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rfatideh/confluence-rich-tooltip/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Inline tooltips for Confluence Cloud. Put a word or an info icon anywhere in a sentence, a table cell or an expand: hovering shows a short hint, and clicking opens formatted details with lists, links and even tables.

![Hovering and clicking tooltips on a Confluence page](docs/media/demo.gif)

| Hover for a short hint                                             | Click for formatted details                                      |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| ![Hover text on an abbreviation](docs/media/hover.png)             | ![Details with a table and a link](docs/media/details-table.png) |
| **Icons in table cells**                                           | **Settings with a rich-text editor**                             |
| ![Info icon details in a table cell](docs/media/icon-in-table.png) | ![The tooltip settings dialog](docs/media/settings.png)          |

## Features

- **Inline everywhere:** in text, table cells and expands, at the size of the text around it.
- **Two levels:** plain hover text, plus details on click. A dotted underline means "hover me"; blue means "click me".
- **Rich details:** written in Atlassian's rich-text editor, or as Confluence's document format (ADF) through the API, which also allows tables, panels and status labels.
- **Exports and search:** PDF and Word exports print the tooltip as "label (details)", and the label, hover text and details are searchable in Confluence.
- **Accessible:** keyboard reachable, with named icons and a labelled details dialog.
- **Nothing leaves Confluence:** no permissions, no storage, no outside traffic. It runs entirely on Atlassian's platform.
- **Translatable:** all text lives in `locales/`.

## Using it

Type `/Rich Tooltip` in the editor. In the settings dialog:

| Field                   | What it does                                             |
| ----------------------- | -------------------------------------------------------- |
| Text shown on the page  | The word or phrase in the sentence. Empty: an info icon. |
| Hover text              | Plain text shown on hover.                               |
| Details shown on click  | Formatted details. Empty: the tooltip is hover only.     |
| Add "Click for details" | Appends a hint to the hover text when there are details. |

Details written through the API with elements the editor can't show, such as tables, are kept as they are when you save the dialog.

## Writing it through the API

A tooltip is an `inlineExtension` node inside a paragraph or table cell:

```json
{
  "type": "inlineExtension",
  "attrs": {
    "extensionType": "com.atlassian.ecosystem",
    "extensionKey": "<app-id>/<environment-id>/static/rich-tooltip",
    "text": "PASS (the details on one line)",
    "parameters": {
      "layout": "inlineExtension",
      "guestParams": {
        "label": "PASS",
        "hint": "All checks passed",
        "content": "{\"type\":\"doc\",\"version\":1,\"content\":[…]}",
        "summary": "the details on one line",
        "showClickHint": true
      },
      "render": "native",
      "extensionId": "ari:cloud:ecosystem::extension/<app-id>/<environment-id>/static/rich-tooltip",
      "extensionTitle": "Rich Tooltip"
    }
  }
}
```

- `content` is an ADF document stored as JSON text.
- `summary` is the details as one line of plain text. It feeds Confluence search, and readers that skip app macros can still find it in the raw page.
- `text` is the macro's fallback text. Keep it in step with `summary` when you write tooltips through the API.

## Limits

These come from Confluence Cloud and Forge, not from this app:

- **Hover text is plain:** no line breaks, links or formatting. Use the click details for those.
- **No hover on touch screens:** a tap opens the details; hover-only tooltips show nothing there.
- **Nested tooltips** inside details show as plain "label (details)" text.
- **Markdown reads skip the macro:** Atlassian's MCP server and other markdown converters drop app macros. Keep content every reader must see in the page itself, for example in an expand.

## Development

Requirements: Node.js 26 (`nvm use`), an Atlassian account and a free [Confluence Cloud developer site](https://go.atlassian.com/cloud-dev).

```sh
npm install
npm test                  # Vitest
npm run check             # Biome: formatting and lint (npm run fix applies safe fixes)
npm run forge -- login    # once, with your own Atlassian API token
npm run forge -- register # your own copy of the app; writes its id into manifest.yml
npm run forge -- deploy
npm run forge -- install --site <your-site>.atlassian.net --product confluence
```

The Forge CLI is not a dependency of the app, so its own packages never count in the app's vulnerability scan. `npm run forge` runs a pinned version through npx.

| Path                      | Contents                                                              |
| ------------------------- | --------------------------------------------------------------------- |
| `src/frontend/index.jsx`  | The tooltip on the page                                               |
| `src/frontend/config.jsx` | The settings dialog                                                   |
| `src/index.js`            | The export function: "label (details)" for PDF, Word and page history |
| `src/shared/content.js`   | Turning settings into ADF, and ADF into one line of text              |
| `locales/`                | Translations                                                          |

### Translations

Add a file such as `locales/de-DE.json` with the same keys as `en-US.json`, and list it under `translations.resources` in `manifest.yml`. Forge picks the reader's Atlassian language and falls back to English.

## License, terms and privacy

- **Source code:** [MIT License](LICENSE). Atlassian's Forge packages, installed from npm, stay under Atlassian's own terms.
- **Using the app from the Atlassian Marketplace:** the [Bonterms Standard End User Agreement](https://www.atlassian.com/licensing/marketplace/end-user-agreement-v1), which Atlassian offers as the standard agreement for Marketplace apps, with no extra provider terms.
- **Privacy:** [PRIVACY.md](PRIVACY.md). The app stores and sends nothing; tooltip content stays in your Confluence pages.
- **Security:** [SECURITY.md](SECURITY.md).
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).
