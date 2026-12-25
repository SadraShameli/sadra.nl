import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';

export function expectedFigureReason(
    toolsT: ToolsText['t'],
    {
        modeledUnavailableReason,
    }: { readonly modeledUnavailableReason: null | string },
): string {
    return modeledUnavailableReason === null
        ? toolsT('missingReason.engine')
        : sentenceOf(modeledUnavailableReason);
}
