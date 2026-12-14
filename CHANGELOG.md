# Changelog

All notable changes are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

- Inline tooltip macro for Confluence Cloud: a label or info icon in text, table cells and expands.
- Hover shows plain text; click opens the details, written in Atlassian's rich-text editor or as ADF.
- The label matches the size of the text around it.
- PDF, Word and page-history exports print the tooltip as "label (details)", or "label (hover text)" for hover-only tooltips.
- Label, hover text and details are indexed for Confluence search.
- Tooltips nested in another tooltip's details show as "label (details)".
- In the editor, the details open above the label so Confluence's macro toolbar stays reachable.
- The settings dialog keeps details it can't edit, such as tables written through the API, instead of showing them empty.
- Translatable: all text is in `locales/`, with English included.
- Keyboard and screen-reader support: named info icons and a labelled details dialog.
