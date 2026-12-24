import { type InstrumentSpec } from '~/lib/prop-calculator';

import { type ToolsText } from './ToolsText';

export function instrumentPointValueLabel(
    { format, t }: ToolsText,
    spec: InstrumentSpec,
): string {
    return t('pointValue', {
        symbol: spec.symbol,
        value: format.wholeOrCentsCurrency(spec.pointValue),
    });
}
