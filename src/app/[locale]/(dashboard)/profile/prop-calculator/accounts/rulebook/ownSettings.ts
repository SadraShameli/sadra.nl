import { type TextContext } from '~/lib/i18n/Translator';
import {
    DEFAULT_RULEBOOK,
    rulebookDeviation,
    type RulebookParameters,
    RuleSource,
} from '~/lib/prop-calculator/advisor';

import {
    type ChoiceFieldName,
    comparableText,
    DEFAULT_FORM_VALUES,
    type RulebookFieldName,
    type RulebookText,
    rulebookToFormValues,
    settingValueText,
    TEXT_FIELD_NAMES,
    TEXT_FIELDS,
    textFieldCopy,
} from './rulebookFormValues';
import { sortedByTab } from './rulebookTabs';

export interface OwnSetting {
    readonly label: string;
    readonly name: RulebookFieldName;
    readonly standard: string;
    readonly value: string;
}

interface ChoiceSetting {
    readonly label: string;
    readonly name: ChoiceFieldName;
    readonly source: RuleSource;
    readonly write: (rulebook: RulebookParameters) => string;
}

export function ownSettingsOf(
    text: RulebookText,
    toolsText: TextContext<'propTools'>,
    rulebook: RulebookParameters,
): readonly OwnSetting[] {
    const { t } = text;
    const differing = new Set(rulebookDeviation(rulebook));
    const values = rulebookToFormValues(rulebook);
    const choices: readonly ChoiceSetting[] = [
        {
            label: t('eval.mode'),
            name: 'eval.mode',
            source: RuleSource.GeneralDerivation,
            write: (r) => t(`eval.modeOption.${r.eval.mode}`),
        },
        {
            label: t('eval.ladderSource'),
            name: 'eval.ladderFractionSource',
            source: RuleSource.GeneralDerivation,
            write: (r) =>
                t(`eval.ladderSourceOption.${r.eval.ladderFractionSource}`),
        },
        {
            label: t('dayStop'),
            name: 'funded.stopRule.kind',
            source: RuleSource.HisNumbers,
            write: (r) => toolsText.t(`dayStop.kind.${r.funded.stopRule.kind}`),
        },
        {
            label: t('reviewDay'),
            name: 'review.weekday',
            source: RuleSource.ReassessmentCadence,
            write: (r) => t(`weekday.${r.review.weekday}`),
        },
    ];
    const settings: readonly OwnSetting[] = [
        ...TEXT_FIELD_NAMES.flatMap((name): OwnSetting[] => {
            const { kind, read, source } = TEXT_FIELDS[name];
            const value = read(values);
            const standard = read(DEFAULT_FORM_VALUES);
            return source === null ||
                standard === '' ||
                !differing.has(source) ||
                comparableText(kind, value) === comparableText(kind, standard)
                ? []
                : [
                      {
                          label: textFieldCopy(text, name).label,
                          name,
                          standard: settingValueText(text, kind, standard),
                          value: settingValueText(text, kind, value),
                      },
                  ];
        }),
        ...choices.flatMap(({ label, name, source, write }): OwnSetting[] => {
            const value = write(rulebook);
            const standard = write(DEFAULT_RULEBOOK);
            return value === standard || !differing.has(source)
                ? []
                : [{ label, name, standard, value }];
        }),
    ];
    return sortedByTab(settings.map(({ name }) => name)).flatMap((name) =>
        settings.filter((setting) => setting.name === name),
    );
}
