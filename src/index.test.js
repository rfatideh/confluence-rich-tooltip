import { describe, expect, it } from 'vitest';

import { exportTooltip } from './index';

const doc = (...content) => ({ type: 'doc', version: 1, content });
const paragraph = (...content) => ({ type: 'paragraph', content });
const text = (value, marks) => (marks ? { type: 'text', text: value, marks } : { type: 'text', text: value });
const link = (value, href) => text(value, [{ type: 'link', attrs: { href } }]);

const exportedLine = async (config) => {
  const result = await exportTooltip({ context: { extension: { config } } });
  expect(result.content).toHaveLength(1);
  return result.content[0].content;
};

describe('exportTooltip', () => {
  it('prints the label with its details on one line, keeping links', async () => {
    const details = doc(
      paragraph(text('All checks passed.')),
      paragraph(text('See '), link('the report', 'https://example.com')),
    );

    const line = await exportedLine({ label: 'PASS', hint: 'Gate result', content: JSON.stringify(details) });

    expect(line).toEqual([
      text('PASS'),
      text(' ('),
      text('All checks passed.'),
      text(' '),
      text('See '),
      link('the report', 'https://example.com'),
      text(')'),
    ]);
  });

  it('falls back to the hover text when there are no details, and to brackets alone for an icon', async () => {
    expect(await exportedLine({ label: 'API', hint: 'Application programming interface' })).toEqual([
      text('API'),
      text(' ('),
      text('Application programming interface'),
      text(')'),
    ]);
    expect(await exportedLine({ label: '', hint: 'Only a hint' })).toEqual([text('('), text('Only a hint'), text(')')]);
  });

  it('prints a bare label, or nothing, when there is nothing to explain', async () => {
    expect(await exportedLine({ label: 'Term', content: JSON.stringify(doc(paragraph())) })).toEqual([text('Term')]);
    expect(await exportedLine({})).toEqual([]);
  });
});
