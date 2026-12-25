import { useText } from '~/lib/i18n/useText';
import {
    AssumptionBias,
    AssumptionKind,
    type SizingAssumption,
} from '~/lib/prop-calculator/advisor';

import { type AssumptionView } from './adviceViewModel';

export function AssumptionsList({
    assumptions,
    isFirmDataUnverified = false,
    sizing = [],
}: {
    readonly assumptions: readonly AssumptionView[];
    readonly isFirmDataUnverified?: boolean;
    readonly sizing?: readonly SizingAssumption[];
}) {
    const { t } = useText('propAccountDetail');
    const engineText = useText('propEngine');
    return (
        <ul className="flex flex-col gap-1 text-sm">
            {isFirmDataUnverified && (
                <li>{t('advicePanel.assumptions.unverified')}</li>
            )}
            {sizing.map((assumption) => (
                <li key={assumption}>
                    {engineText.t(`advisor.assumption.sizing.${assumption}`)}
                </li>
            ))}
            {assumptions.map((assumption) => (
                <li key={assumption.text}>
                    {assumption.bias === AssumptionBias.Neutral ||
                    assumption.kind === AssumptionKind.LiveTriggersNotChecked
                        ? assumption.text
                        : t(`advicePanel.assumptions.bias.${assumption.bias}`, {
                              text: assumption.text,
                          })}
                </li>
            ))}
            {assumptions.length + sizing.length === 0 &&
                !isFirmDataUnverified && (
                    <li>{t('advicePanel.assumptions.empty')}</li>
                )}
        </ul>
    );
}
