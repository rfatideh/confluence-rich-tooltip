# Privacy policy

Last updated: 2026-12-14

This policy covers the Rich Tooltip app for Confluence Cloud ("the app"), published by Reza Fatideh ("we").

## Summary

The app collects, stores and sends no personal data. Everything a tooltip shows is saved inside the Confluence page it sits on, by Confluence itself.

## What the app handles

- **Tooltip content.** The label, hover text and details of each tooltip are saved as the settings of that macro in the Confluence page. They are stored, backed up, permissioned and deleted by Atlassian together with the page, under Atlassian's own privacy policy. The app has no copy of them.
- **Rendering.** The tooltip is drawn in the reader's browser by Atlassian's Forge platform. To export a page (PDF, Word, page history), Confluence calls the app's export function on Atlassian's Forge platform. That function reads the tooltip's settings from the request, returns text, and keeps nothing.

## What the app does not do

- It has no access to the Confluence API (no permission scopes).
- It stores nothing in Forge storage or any other database.
- It sends no data outside Atlassian: no egress, no analytics, no tracking, no cookies.
- It writes no page content or personal data to logs.

## Where data lives

The app runs entirely on Atlassian's Forge platform ("Runs on Atlassian"). Tooltip content stays wherever your Confluence site keeps its pages, including any data residency location you have chosen. See [Atlassian's privacy policy](https://www.atlassian.com/legal/privacy-policy) and [Forge's data residency documentation](https://developer.atlassian.com/platform/forge/data-residency/).

## Sub-processors

Atlassian, as the operator of Confluence Cloud and the Forge platform. We use no other sub-processors.

## Removing data

Uninstalling the app leaves the tooltip settings in your pages, as Confluence keeps all page content; the tooltips then show as unavailable macros. To remove them, delete the macros from the pages or delete the pages.

## Changes

We will post changes to this policy here and update the date above.

## Contact

r.fatideh@gmail.com
