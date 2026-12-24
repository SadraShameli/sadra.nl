import { uncertainCurrencyText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/value/valueCardsModel';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { useText } from '~/lib/i18n/useText';

import {
    type PayoutStakeView,
    type ValueSection,
    ValueSectionKind,
} from './adviceValueModel';
import { LiveTransferNotesList } from './LiveTransferNotesList';

export function PayoutReadyBanner({
    flag,
    stake,
}: {
    readonly flag: null | { readonly excess: number };
    readonly stake: null | ValueSection<PayoutStakeView>;
}) {
    const { format, t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-2 rounded-lg border border-line p-4">
            <PanelSubheading>
                {t('advicePanel.payout.ready.title')}
            </PanelSubheading>
            <p className="text-sm">{t('advicePanel.payout.ready.body')}</p>
            <p className="text-sm text-muted-foreground">
                {t('advicePanel.payout.ready.lesson')}
            </p>
            {flag !== null && (
                <StatusRow
                    detail={t('advicePanel.payout.ready.flag', {
                        excess: format.currency(flag.excess, 2),
                    })}
                    title={t('advicePanel.payout.ready.flagTitle')}
                    tone={StatusTone.Warn}
                />
            )}
            {stake !== null && <StakeLines stake={stake} />}
        </div>
    );
}

function StakeLines({
    stake,
}: {
    readonly stake: ValueSection<PayoutStakeView>;
}) {
    const { format, t } = useText('propAccountDetail');
    switch (stake.kind) {
        case ValueSectionKind.Failed: {
            return (
                <p className="text-sm text-muted-foreground">
                    {t('advicePanel.payout.stake.leftOut', {
                        reason: stake.reason,
                    })}
                </p>
            );
        }
        case ValueSectionKind.NotModeled: {
            return (
                <p className="text-sm text-muted-foreground">
                    {t('advicePanel.payout.stake.notModeled')}
                </p>
            );
        }
        case ValueSectionKind.Ready: {
            const { view } = stake;
            return (
                <div className="flex flex-col gap-1 text-sm">
                    <p className="font-medium">
                        {t('advicePanel.payout.stake.title')}
                    </p>
                    <p>
                        {t('advicePanel.payout.stake.requesting', {
                            value: uncertainCurrencyText(
                                format,
                                view.requestNow,
                            ),
                        })}
                    </p>
                    <p>
                        {t('advicePanel.payout.stake.continuing', {
                            value: uncertainCurrencyText(
                                format,
                                view.continueNow,
                            ),
                        })}
                    </p>
                    <p>
                        {t('advicePanel.payout.stake.receive', {
                            amount: format.currency(view.traderReceivesNow, 2),
                        })}
                    </p>
                    {view.whatIf !== null && (
                        <p className="text-muted-foreground">
                            {t('advicePanel.payout.stake.whatIf', {
                                risk: format.currency(view.whatIf.risk, 2),
                                value: uncertainCurrencyText(
                                    format,
                                    view.whatIf.value,
                                ),
                            })}
                        </p>
                    )}
                    <LiveTransferNotesList
                        label={t('advicePanel.payout.ready.hazardLabel')}
                        notes={view.liveTransferNotes}
                    />
                </div>
            );
        }
    }
}
