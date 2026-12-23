import { type MessageKey } from '~/lib/i18n/Translator';
import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator';

import { type ToolPagesText } from './ToolPagesText';

export type InputHintId = MessageKey<'propToolPages.inputHint'>;

export type KpiId = MessageKey<'propToolPages.kpi'>;

export type PanelId = Exclude<
    MessageKey<'propToolPages.panel'>,
    'planComparison'
>;

export function inputHint({ t }: ToolPagesText, id: InputHintId): string {
    return t(`inputHint.${id}`);
}

export function kpiDescription({ t }: ToolPagesText, id: KpiId): string {
    return id === 'monthlyNet'
        ? t('kpi.monthlyNet', { days: String(TRADING_DAYS_PER_MONTH) })
        : t(`kpi.${id}`);
}

export function panelDescription({ t }: ToolPagesText, id: PanelId): string {
    return t(`panel.${id}`);
}

export function planComparisonDescription(
    { t }: ToolPagesText,
    scale: string,
): string {
    return t('panel.planComparison', { scale });
}
