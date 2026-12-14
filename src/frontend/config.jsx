import { view } from '@forge/bridge';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  Checkbox,
  ChromelessEditor,
  I18nProvider,
  Inline,
  Label,
  SectionMessage,
  Stack,
  Text,
  Textfield,
  useTranslation,
  xcss,
} from '@forge/react';
import React, { useEffect, useRef, useState } from 'react';

import { adfToPlainText, contentToAdf, isEditableInSettings } from '../shared/content';

const EDITOR_FEATURES = {
  blockType: true,
  codeBlock: true,
  hyperLink: true,
  insertBlock: true,
  list: true,
  quickInsert: true,
  textColor: true,
  textFormatting: true,
};

const editorFrameStyle = xcss({
  borderWidth: 'border.width',
  borderStyle: 'solid',
  borderColor: 'color.border.input',
  borderRadius: 'border.radius',
  padding: 'space.100',
  minHeight: '160px',
});

// Typed values live in a ref: re-rendering on every keystroke resets the fields and the editor.
const TooltipSettings = () => {
  const { t } = useTranslation();
  const [initial, setInitial] = useState(null);
  const values = useRef({ label: '', hint: '', content: undefined, showClickHint: true });

  // A newly inserted macro has no config yet, so read the context once instead of waiting for one.
  useEffect(() => {
    view.getContext().then((context) => {
      const config = context?.extension?.config ?? {};
      values.current = {
        label: config.label ?? '',
        hint: config.hint ?? '',
        content: contentToAdf(config.content) ?? undefined,
        showClickHint: config.showClickHint !== false,
      };
      setInitial(values.current);
    });
  }, []);

  const save = () => {
    const { label, hint, content, showClickHint } = values.current;
    return view.submit({
      config: {
        label,
        hint,
        content: content ? JSON.stringify(content) : '',
        summary: adfToPlainText(content),
        showClickHint,
      },
    });
  };

  if (!initial) return <Text>{t('settings.loading')}</Text>;

  return (
    <Stack space="space.200">
      <Stack space="space.050">
        <Label labelFor="label">{t('settings.label')}</Label>
        <Textfield
          id="label"
          defaultValue={initial.label}
          onChange={(event) => {
            values.current.label = event.target.value;
          }}
        />
      </Stack>
      <Stack space="space.050">
        <Label labelFor="hint">{t('settings.hint')}</Label>
        <Textfield
          id="hint"
          defaultValue={initial.hint}
          onChange={(event) => {
            values.current.hint = event.target.value;
          }}
        />
      </Stack>
      <Stack space="space.050">
        <Label labelFor="content">{t('settings.details')}</Label>
        {isEditableInSettings(initial.content) ? (
          <Box xcss={editorFrameStyle}>
            <ChromelessEditor
              defaultValue={initial.content}
              features={EDITOR_FEATURES}
              onChange={(value) => {
                values.current.content = value;
              }}
            />
          </Box>
        ) : (
          <SectionMessage appearance="information">
            <Text>{t('settings.detailsNotEditable')}</Text>
          </SectionMessage>
        )}
      </Stack>
      <Checkbox
        name="showClickHint"
        label={t('settings.showClickHint')}
        defaultChecked={initial.showClickHint}
        onChange={(event) => {
          values.current.showClickHint = event.target.checked;
        }}
      />
      <Inline alignInline="end">
        <ButtonGroup>
          <Button appearance="subtle" onClick={() => view.close()}>
            {t('settings.cancel')}
          </Button>
          <Button appearance="primary" onClick={save}>
            {t('settings.save')}
          </Button>
        </ButtonGroup>
      </Inline>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <I18nProvider>
      <TooltipSettings />
    </I18nProvider>
  </React.StrictMode>,
);
