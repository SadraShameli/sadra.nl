import { CircleCheck, CircleDashed } from 'lucide-react';

import { EstimateText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EstimateText';
import { DetailList, type DetailListItem } from '~/components/DetailList';
import { InfoNote } from '~/components/InfoNote';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { SkeletonText } from '~/components/ui/skeleton';
import { WarningNote } from '~/components/WarningNote';
import { useText } from '~/lib/i18n/useText';

import {
    type PayoutStakeView,
    type ValueSection,
    ValueSectionKind,
} from './adviceValueModel';
import { type PayoutAdviceViewModel } from './adviceViewModel';
import { type PayoutPathItem } from './payoutPathItems';

const CENTS = 2;

export function PayoutFigures({
    view,
}: {
    readonly view: PayoutAdviceViewModel;
}) {
    const { format, t } = useText('propAccountDetail');
    const hasHigherPayout =
        view.highestPayout !== null &&
        view.highestPayout !== view.requestAmount;
    const items: readonly DetailListItem[] = [
        ...(view.requestAmount === null
            ? []
            : [
                  {
                      id: 'requested',
                      label: t('advicePanel.payout.requested'),
                      value: format.currency(view.requestAmount, CENTS),
                  },
              ]),
        ...(view.netAfterSplit === null
            ? []
            : [
                  {
                      id: 'received',
                      label: t('advicePanel.payout.received'),
                      value: format.currency(view.netAfterSplit, CENTS),
                  },
              ]),
        ...(hasHigherPayout
            ? [
                  {
                      id: 'withdrawable',
                      label: t('advicePanel.payout.withdrawable'),
                      value: format.currency(view.highestPayout, CENTS),
                  },
              ]
            : []),
    ];
    return (
        <div className="flex flex-col gap-3 text-sm empty:hidden">
            {items.length > 0 && <DetailList items={items} />}
            {view.noticeText !== null && (
                <WarningNote>{view.noticeText}</WarningNote>
            )}
            {hasHigherPayout && view.isHeldByCushion && (
                <p className="text-muted-foreground">
                    {t('advicePanel.payout.heldByCushion')}
                </p>
            )}
            {view.capTexts.length > 0 && (
                <ul className="flex flex-col gap-1 text-muted-foreground">
                    {view.capTexts.map((text, index) => (
                        <li key={String(index)}>{text}</li>
                    ))}
                </ul>
            )}
            {view.personalOverrideWarningText !== null && (
                <WarningNote role="alert">
                    {view.personalOverrideWarningText}
                </WarningNote>
            )}
        </div>
    );
}

export function PayoutPath({
    items,
}: {
    readonly items: readonly PayoutPathItem[];
}) {
    const { t } = useText('propAccountDetail');
    return (
        <ul className="flex flex-col gap-2 text-sm">
            {items.map(({ isMet, text }) => (
                <li
                    className="flex items-start gap-2 data-[met=true]:text-ink-muted"
                    data-met={isMet}
                    key={text}
                >
                    {isMet ? (
                        <CircleCheck
                            aria-hidden
                            className="mt-0.5 size-4 shrink-0"
                        />
                    ) : (
                        <CircleDashed
                            aria-hidden
                            className="mt-0.5 size-4 shrink-0"
                        />
                    )}
                    <span>
                        <span className="sr-only">
                            {t(
                                isMet
                                    ? 'advicePanel.payout.met'
                                    : 'advicePanel.payout.open',
                            )}{' '}
                        </span>
                        {text}
                    </span>
                </li>
            ))}
        </ul>
    );
}

export function PayoutStake({
    excess,
    isLoading,
    stake,
}: {
    readonly excess: number;
    readonly isLoading: boolean;
    readonly stake: null | ValueSection<PayoutStakeView>;
}) {
    const { format, t } = useText('propAccountDetail');
    return (
        <div className="flex flex-col gap-3">
            {excess > 0 && (
                <StatusRow
                    detail={t('advicePanel.payout.ready.flag', {
                        excess: format.currency(excess, CENTS),
                    })}
                    title={t('advicePanel.payout.ready.flagTitle')}
                    tone={StatusTone.Fail}
                />
            )}
            <p className="text-sm text-muted-foreground">
                {t('advicePanel.payout.ready.lesson')}
            </p>
            {(stake !== null || isLoading) && (
                <StakeLines isLoading={isLoading} stake={stake} />
            )}
        </div>
    );
}

function StakeLines({
    isLoading,
    stake,
}: {
    readonly isLoading: boolean;
    readonly stake: null | ValueSection<PayoutStakeView>;
}) {
    const { format, t } = useText('propAccountDetail');
    if (stake?.kind === ValueSectionKind.Failed) {
        return (
            <InfoNote>
                {t('advicePanel.payout.stake.leftOut', {
                    reason: stake.reason,
                })}
            </InfoNote>
        );
    }
    if (stake?.kind === ValueSectionKind.NotModeled) {
        return <InfoNote>{t('advicePanel.payout.stake.notModeled')}</InfoNote>;
    }
    const view = stake?.view ?? null;
    const amountOf = (value: null | PayoutStakeView['requestNow']) =>
        value === null ? (
            <SkeletonText className="w-24" />
        ) : (
            <EstimateText
                text={
                    value.standardError === null
                        ? format.currency(value.value)
                        : `${format.currency(value.value)} ± ${format.currency(value.standardError)}`
                }
            />
        );
    return (
        <div aria-busy={isLoading || undefined} className="flex flex-col gap-3">
            <PanelSubheading
                info={
                    view === null || view.liveTransferNotes.length === 0
                        ? undefined
                        : view.liveTransferNotes.map((note, index) => (
                              <p key={String(index)}>{note}</p>
                          ))
                }
            >
                {t('advicePanel.payout.stake.title')}
            </PanelSubheading>
            <DetailList
                items={[
                    {
                        id: 'request',
                        label: t('advicePanel.payout.stake.requesting'),
                        value: amountOf(view?.requestNow ?? null),
                    },
                    {
                        id: 'continue',
                        label: t('advicePanel.payout.stake.continuing'),
                        value: amountOf(view?.continueNow ?? null),
                    },
                    ...(view?.whatIf == null
                        ? []
                        : [
                              {
                                  id: 'what-if',
                                  label: t('advicePanel.payout.stake.whatIf', {
                                      risk: format.currency(
                                          view.whatIf.risk,
                                          CENTS,
                                      ),
                                  }),
                                  value: amountOf(view.whatIf.value),
                              },
                          ]),
                ]}
            />
        </div>
    );
}
