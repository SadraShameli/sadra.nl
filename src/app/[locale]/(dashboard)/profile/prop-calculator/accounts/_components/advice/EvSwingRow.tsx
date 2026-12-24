import { signedCurrencyText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { useText } from '~/lib/i18n/useText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import {
    type EvSwingRowView,
    type EvSwingView,
    ValueSectionKind,
} from './adviceValueModel';

export function EvSwingRow({ view }: { readonly view: EvSwingView }) {
    const { t } = useText('propAccountDetail');
    switch (view.kind) {
        case ValueSectionKind.Failed: {
            return (
                <li className="text-sm text-muted-foreground">
                    {t('advicePanel.swing.leftOut', {
                        reason: view.reason,
                        trade: String(view.index),
                    })}
                </li>
            );
        }
        case ValueSectionKind.NotModeled: {
            return (
                <li className="text-sm text-muted-foreground">
                    {t('advicePanel.swing.notModeled', {
                        trade: String(view.index),
                    })}
                </li>
            );
        }
        case ValueSectionKind.Ready: {
            return <ReadySwingRow row={view.row} />;
        }
    }
}

function deltaText(
    { format, t }: AccountDetailText,
    delta: UncertainValue,
): string {
    const amount = signedCurrencyText(format, delta.value);
    return delta.standardError === null
        ? t('advicePanel.swing.delta', { amount })
        : t('advicePanel.swing.deltaWithSpread', {
              amount,
              spread: format.wholeOrCentsCurrency(delta.standardError),
          });
}

function ReadySwingRow({ row }: { readonly row: EvSwingRowView }) {
    const text = useText('propAccountDetail');
    const { format, t } = text;
    return (
        <li className="flex flex-col gap-0.5 text-sm">
            <span>
                {t('advicePanel.swing.row', {
                    chance: format.percent(row.winProbability, 0),
                    loss: deltaText(text, row.lossDelta),
                    risk: row.risk.text,
                    rr: format.exact(row.rr),
                    trade: String(row.index),
                    unit: row.risk.label,
                    win: deltaText(text, row.winDelta),
                })}
            </span>
            {row.bust !== null && (
                <span className="text-muted-foreground">
                    {t('advicePanel.swing.bust', {
                        fee: format.currency(row.bust.replacementFee, 2),
                        lag: rebuyLagText(format, row.bust.rebuyLagDays),
                    })}
                </span>
            )}
        </li>
    );
}

function rebuyLagText(format: LocaleFormat, days: number): string {
    return days === 0 ? 'none' : format.exact(days);
}
