import ForgeReconciler, {
  AdfRenderer,
  Box,
  I18nProvider,
  Icon,
  Popup,
  Pressable,
  Text,
  Tooltip,
  useConfig,
  useProductContext,
  useTranslation,
  xcss,
} from '@forge/react';
import React, { useState } from 'react';

import { containsNode, contentToAdf, fitTablesToWidth, nestedTooltipText } from '../shared/content';

// Forge's tooltip takes one plain string and folds line breaks into spaces.
const HINT_SEPARATOR = ' · ';
const WIDE_POPUP_WIDTH = 640;
const TABLE_WIDTH = WIDE_POPUP_WIDTH - 40;

const labelBase = {
  backgroundColor: 'color.background.neutral.subtle',
  padding: 'space.0',
  borderRadius: 'border.radius.050',
};

const dottedUnderline = {
  borderBottomWidth: 'border.width',
  borderBottomStyle: 'dotted',
  borderBottomColor: 'color.border.bold',
};

// Blue: click opens details. Dotted underline: hover shows a hint. A label with both gets both.
const labelStyles = {
  plain: xcss({ ...labelBase, color: 'color.text' }),
  hover: xcss({ ...labelBase, ...dottedUnderline, color: 'color.text' }),
  click: xcss({ ...labelBase, color: 'color.link' }),
  hoverAndClick: xcss({ ...labelBase, ...dottedUnderline, color: 'color.link' }),
};

const labelStyle = (hasHover, isClickable) => {
  if (hasHover && isClickable) return labelStyles.hoverAndClick;
  if (isClickable) return labelStyles.click;
  return hasHover ? labelStyles.hover : labelStyles.plain;
};

const popupStyle = xcss({
  maxWidth: '360px',
  padding: 'space.150',
});

// The renderer draws tables at page width, so a popup holding one needs more room.
const wideTablePopupStyle = xcss({
  width: `${WIDE_POPUP_WIDTH}px`,
  maxWidth: '90vw',
  padding: 'space.150',
});

const replaceNestedTooltip = (node) =>
  node.type === 'inlineExtension' ? { type: 'text', text: nestedTooltipText(node) || ' ' } : undefined;

const RichTooltip = () => {
  const { t } = useTranslation();
  const config = useConfig() ?? {};
  const isEditing = Boolean(useProductContext()?.extension?.isEditing);
  const [isOpen, setIsOpen] = useState(false);

  const parsed = contentToAdf(config.content);
  const hasTable = containsNode(parsed, 'table');
  const document = hasTable ? fitTablesToWidth(parsed, TABLE_WIDTH) : parsed;
  const label = config.label ?? '';
  const showsClickHint = Boolean(document) && config.showClickHint !== false;
  const hoverText = [config.hint, showsClickHint ? t('tooltip.clickHint') : null].filter(Boolean).join(HINT_SEPARATOR);
  const isIcon = !label;

  const anchor = (
    <Pressable
      xcss={labelStyle(Boolean(hoverText) && !isIcon, Boolean(document))}
      onClick={() => document && setIsOpen(!isOpen)}
    >
      {isIcon ? (
        <Icon
          glyph="information-circle"
          label={config.hint || t('tooltip.iconName')}
          size="small"
          color={document ? 'color.link' : 'color.icon.subtle'}
        />
      ) : (
        // A span with the page's body size: Confluence's paragraph rule would size a <p> from the button's small font.
        <Text as="span" size="large">
          {label}
        </Text>
      )}
    </Pressable>
  );

  const withHover = (element) => (hoverText ? <Tooltip content={hoverText}>{element}</Tooltip> : element);

  if (!document) return withHover(anchor);

  return (
    <Popup
      isOpen={isOpen}
      role="dialog"
      label={isIcon ? t('tooltip.iconName') : t('tooltip.detailsFor', { label })}
      onClose={() => setIsOpen(false)}
      // In the editor, Confluence's macro toolbar sits below the macro, so the details open above it there.
      placement={isEditing ? 'top-start' : 'bottom-start'}
      content={() => (
        <Box xcss={hasTable ? wideTablePopupStyle : popupStyle}>
          <AdfRenderer document={document} replaceUnsupportedNode={replaceNestedTooltip} />
        </Box>
      )}
      trigger={() => withHover(anchor)}
    />
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <I18nProvider>
      <RichTooltip />
    </I18nProvider>
  </React.StrictMode>,
);
