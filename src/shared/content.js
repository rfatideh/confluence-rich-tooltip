const EXPORT_BLOCK_SEPARATOR = '; ';
const INLINE_MARKS_KEPT_IN_EXPORT = new Set(['link', 'strong', 'em', 'code', 'strike']);

const textToAdf = (text) => ({
  type: 'doc',
  version: 1,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const isEmptyParagraph = (node) => node.type === 'paragraph' && !node.content?.length;

// An emptied editor still holds one empty paragraph.
const hasBlocks = (doc) => Array.isArray(doc?.content) && doc.content.some((node) => !isEmptyParagraph(node));

// Content is an ADF document, stored as JSON text by the settings editor and by the API.
export const contentToAdf = (content) => {
  if (!content) return null;
  if (typeof content === 'object') return hasBlocks(content) ? content : null;
  if (!content.trim()) return null;
  try {
    const doc = JSON.parse(content);
    return hasBlocks(doc) ? doc : null;
  } catch {
    return textToAdf(content.trim());
  }
};

const fitCellsToWidth = (row, columnWidth) => ({
  ...row,
  content: (row.content ?? []).map((cell) => ({ ...cell, attrs: { ...cell.attrs, colwidth: [columnWidth] } })),
});

// The renderer sizes tables to the page; give each table and its columns the popup's width instead.
export const fitTablesToWidth = (node, width) => {
  if (node?.type === 'table') {
    const columnCount = Math.max(1, ...(node.content ?? []).map((row) => row.content?.length ?? 0));
    const columnWidth = Math.floor(width / columnCount);
    return {
      ...node,
      attrs: { ...node.attrs, layout: 'align-start', width },
      content: (node.content ?? []).map((row) => fitCellsToWidth(row, columnWidth)),
    };
  }
  return node?.content ? { ...node, content: node.content.map((child) => fitTablesToWidth(child, width)) } : node;
};

export const containsNode = (node, type) =>
  node?.type === type || (node?.content ?? []).some((child) => containsNode(child, type));

const keepExportMarks = (marks) => marks?.filter((mark) => INLINE_MARKS_KEPT_IN_EXPORT.has(mark.type));

const textNode = (text, marks) => {
  const kept = keepExportMarks(marks);
  return kept?.length ? { type: 'text', text, marks: kept } : { type: 'text', text };
};

const TOOLTIP_EXTENSION_SUFFIX = '/static/rich-tooltip';

// A tooltip inside another tooltip's details can't run there, so it shows as "label (details)".
export const nestedTooltipText = (node) => {
  if (!node.attrs?.extensionKey?.endsWith(TOOLTIP_EXTENSION_SUFFIX)) return node.attrs?.text ?? '';
  const { label = '', summary, content } = node.attrs.parameters?.guestParams ?? {};
  const details = summary || adfToPlainText(contentToAdf(content));
  return details ? `${label} (${details})`.trim() : label;
};

const inlineNodesOf = (node) => {
  switch (node.type) {
    case 'inlineExtension':
      return [textNode(nestedTooltipText(node))];
    case 'text':
      return [textNode(node.text, node.marks)];
    case 'status':
    case 'mention':
    case 'emoji':
      return [textNode(node.attrs?.text ?? node.attrs?.shortName ?? '')];
    case 'hardBreak':
      return [textNode(EXPORT_BLOCK_SEPARATOR)];
    default:
      return null;
  }
};

const blockTexts = (node) => {
  const inline = inlineNodesOf(node);
  if (inline) return [inline];
  const children = node.content ?? [];
  if (node.type === 'tableRow') {
    const cells = children.map((cell) => blockTexts(cell).flat());
    return [cells.flatMap((cell, index) => (index > 0 ? [textNode(': '), ...cell] : cell))];
  }
  if (children.every((child) => inlineNodesOf(child))) return [children.flatMap(inlineNodesOf)];
  return children.flatMap(blockTexts);
};

const ENDS_WITH_PUNCTUATION = /[.!?;:]\s*$/;

// A separator after a sentence that already ends in punctuation becomes a plain space.
const softenSeparators = (nodes) =>
  nodes.map((node, index) =>
    node.text === EXPORT_BLOCK_SEPARATOR && ENDS_WITH_PUNCTUATION.test(nodes[index - 1]?.text ?? '')
      ? { ...node, text: ' ' }
      : node,
  );

// One line of inline content for exports: blocks, rows and list items joined by "; ".
export const adfToInlineNodes = (doc) =>
  softenSeparators(
    blockTexts(doc)
      .filter((block) => block.some((node) => node.text?.trim()))
      .flatMap((block, index) => (index > 0 ? [textNode(EXPORT_BLOCK_SEPARATOR), ...block] : block)),
  );

const linkHref = (node) => node.marks?.find((mark) => mark.type === 'link')?.attrs?.href;

// The details as one line of plain text, for search, readers that skip the macro, and the fallback text.
export const adfToPlainText = (doc) =>
  doc
    ? adfToInlineNodes(doc)
        .map((node) => {
          const href = linkHref(node);
          return href && href !== node.text ? `${node.text} (${href})` : node.text;
        })
        .join('')
        .trim()
    : '';

const SETTINGS_EDITOR_NODE_TYPES = new Set([
  'doc',
  'paragraph',
  'text',
  'hardBreak',
  'heading',
  'bulletList',
  'orderedList',
  'listItem',
  'codeBlock',
  'blockquote',
  'rule',
]);

// The settings editor shows nothing for details it can't edit, such as tables written through the API.
export const isEditableInSettings = (node) =>
  !node || (SETTINGS_EDITOR_NODE_TYPES.has(node.type) && (node.content ?? []).every(isEditableInSettings));
