import { adfToInlineNodes, contentToAdf } from './shared/content';

const explanationNodes = (config) => {
  const details = contentToAdf(config.content);
  if (details) return adfToInlineNodes(details);
  return config.hint ? [{ type: 'text', text: config.hint }] : [];
};

// PDF and Word exports cannot hover or click, so the tooltip is printed after its label in brackets.
export const exportTooltip = async (payload) => {
  const config = payload?.context?.extension?.config ?? payload?.config ?? {};
  const label = config.label ?? '';
  const explanation = explanationNodes(config);

  const opening = label ? ' (' : '(';
  const content = [
    ...(label ? [{ type: 'text', text: label }] : []),
    ...(explanation.length ? [{ type: 'text', text: opening }, ...explanation, { type: 'text', text: ')' }] : []),
  ];

  return { type: 'doc', version: 1, content: [{ type: 'paragraph', content }] };
};
