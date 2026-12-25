import { type ToolsText } from './ToolsText';

export function stagedLabel(
    { t }: Pick<ToolsText, 't'>,
    evalLabel: null | string,
    fundedLabel: null | string,
): null | string {
    if (evalLabel === fundedLabel) return evalLabel;
    const parts = [
        ...(evalLabel === null
            ? []
            : [t('planStats.consistencyEval', { label: evalLabel })]),
        ...(fundedLabel === null
            ? []
            : [t('planStats.consistencyFunded', { label: fundedLabel })]),
    ];
    return parts.join(' · ');
}
