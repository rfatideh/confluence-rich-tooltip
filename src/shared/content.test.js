import { describe, expect, it } from 'vitest';

import {
  adfToPlainText,
  containsNode,
  contentToAdf,
  fitTablesToWidth,
  isEditableInSettings,
  nestedTooltipText,
} from './content';

const doc = (...content) => ({ type: 'doc', version: 1, content });
const paragraph = (...content) => ({ type: 'paragraph', content });
const text = (value, marks) => (marks ? { type: 'text', text: value, marks } : { type: 'text', text: value });
const cell = (value) => ({ type: 'tableCell', content: [paragraph(text(value))] });
const row = (...cells) => ({ type: 'tableRow', content: cells });
const table = (...rows) => ({ type: 'table', content: rows });

const TOOLTIP_KEY = 'app-id/env-id/static/rich-tooltip';
const tooltipNode = (guestParams) => ({
  type: 'inlineExtension',
  attrs: { extensionKey: TOOLTIP_KEY, parameters: { guestParams } },
});

describe('contentToAdf', () => {
  it('treats missing, blank and emptied-editor content as no details', () => {
    expect(contentToAdf(undefined)).toBeNull();
    expect(contentToAdf('   ')).toBeNull();
    expect(contentToAdf(JSON.stringify(doc(paragraph())))).toBeNull();
  });

  it('reads ADF stored as JSON text, and turns any other text into a paragraph', () => {
    const details = doc(paragraph(text('Hello')));

    expect(contentToAdf(JSON.stringify(details))).toEqual(details);
    expect(contentToAdf(details)).toEqual(details);
    expect(contentToAdf(' plain words ')).toEqual(doc(paragraph(text('plain words'))));
  });
});

describe('adfToPlainText', () => {
  it('flattens headings, lists, tables and links into one readable line', () => {
    const details = doc(
      { type: 'heading', attrs: { level: 3 }, content: [text('Gate checks')] },
      table(row(cell('Check'), cell('Result')), row(cell('scope'), cell('pass'))),
      {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              paragraph(
                text('Read the '),
                text('guide', [{ type: 'link', attrs: { href: 'https://example.com/guide' } }]),
              ),
            ],
          },
        ],
      },
      paragraph(text('Done.'), { type: 'hardBreak' }, text('Next line'), { type: 'status', attrs: { text: 'OK' } }),
    );

    expect(adfToPlainText(details)).toBe(
      'Gate checks; Check: Result; scope: pass; Read the guide (https://example.com/guide); Done. Next lineOK',
    );
  });

  it('shows a nested tooltip as "label (details)" and another app\'s macro by its fallback text', () => {
    const details = doc(
      paragraph(
        text('Reached '),
        tooltipNode({ label: 'L4', summary: 'final merge request' }),
        text(' after '),
        tooltipNode({ label: 'L3', content: JSON.stringify(doc(paragraph(text('draft only')))) }),
        text(' and '),
        { type: 'inlineExtension', attrs: { extensionKey: 'other-app', text: 'Other macro' } },
      ),
    );

    expect(adfToPlainText(details)).toBe('Reached L4 (final merge request) after L3 (draft only) and Other macro');
    expect(nestedTooltipText(tooltipNode({ label: 'Plain' }))).toBe('Plain');
  });
});

describe('fitTablesToWidth', () => {
  it('sizes every table, however deeply nested, and its columns to the given width', () => {
    const details = doc(paragraph(text('Intro')), { type: 'panel', content: [table(row(cell('a'), cell('b')))] });

    const fitted = fitTablesToWidth(details, 600);
    const fittedTable = fitted.content[1].content[0];

    expect(containsNode(details, 'table')).toBe(true);
    expect(containsNode(doc(paragraph(text('none'))), 'table')).toBe(false);
    expect(fittedTable.attrs).toMatchObject({ layout: 'align-start', width: 600 });
    expect(fittedTable.content[0].content.map((c) => c.attrs.colwidth)).toEqual([[300], [300]]);
    expect(fitted.content[0]).toEqual(details.content[0]);
  });
});

describe('isEditableInSettings', () => {
  it('accepts text, headings and lists but not tables or other rich elements', () => {
    const list = { type: 'bulletList', content: [{ type: 'listItem', content: [paragraph(text('item'))] }] };

    expect(isEditableInSettings(undefined)).toBe(true);
    expect(isEditableInSettings(doc({ type: 'heading', attrs: { level: 2 }, content: [text('Title')] }, list))).toBe(
      true,
    );
    expect(isEditableInSettings(doc(paragraph(text('Intro')), table(row(cell('a')))))).toBe(false);
    expect(isEditableInSettings(doc(paragraph({ type: 'status', attrs: { text: 'OK' } })))).toBe(false);
  });
});
