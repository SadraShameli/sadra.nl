import { uncertainCurrencyText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { useText } from '~/lib/i18n/useText';

import { type OneStepTreeView } from './adviceValueModel';

export function OneStepTree({ tree }: { readonly tree: OneStepTreeView }) {
    const { format, t } = useText('propAccountDetail');
    return (
        <div
            aria-label={t('advicePanel.tree.label')}
            className="flex flex-col gap-1 text-sm"
            role="group"
        >
            <p>
                {t('advicePanel.tree.now', {
                    value: uncertainCurrencyText(format, tree.valueNow),
                })}
            </p>
            <p>
                {t('advicePanel.tree.afterWin', {
                    chance: format.percent(tree.winProbability, 0),
                    value: uncertainCurrencyText(format, tree.valueAfterWin),
                })}
            </p>
            <p>
                {t('advicePanel.tree.afterLoss', {
                    chance: format.percent(1 - tree.winProbability, 0),
                    value: uncertainCurrencyText(format, tree.valueAfterLoss),
                })}
            </p>
            <p>
                {t('advicePanel.tree.continuation', {
                    value: uncertainCurrencyText(format, tree.continuation),
                })}
            </p>
            {tree.replacementFee !== null && (
                <p className="text-muted-foreground">
                    {t('advicePanel.tree.replacement', {
                        fee: format.currency(tree.replacementFee),
                    })}
                </p>
            )}
            <p className="text-muted-foreground">
                {t('adviceValue.valueBasis')}
            </p>
        </div>
    );
}
