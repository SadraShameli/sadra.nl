import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { EstimateText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EstimateText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    DetailList,
    type DetailListItem,
    DetailListLayout,
} from '~/components/DetailList';
import { useText } from '~/lib/i18n/useText';

import {
    type AccountFromStateModel,
    MilestoneValueViewKind,
} from './accountFromStateModel';
import { type OverviewText } from './OverviewText';

export function AccountFromStateDetails({
    hasSummaryAbove = false,
    model,
}: {
    readonly hasSummaryAbove?: boolean;
    readonly model: AccountFromStateModel;
}) {
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { milestone } = model;
    return (
        <div className="flex flex-col gap-3">
            <DetailList
                items={detailItemsOf(t, toolsT, model, hasSummaryAbove)}
                layout={DetailListLayout.Wide}
            />
            {milestone.gates.length > 0 && (
                <ul
                    aria-label={t('fromState.gatesLabel')}
                    className="flex list-disc flex-col gap-1 pl-5 text-xs"
                >
                    {milestone.gates.map((gate) => (
                        <li key={gate}>{gate}</li>
                    ))}
                </ul>
            )}
            {model.liveTransferNotes.length > 0 && (
                <ul
                    aria-label={t('fromState.assumptionsLabel')}
                    className="flex flex-col gap-1 text-xs text-muted-foreground"
                >
                    {model.liveTransferNotes.map((note, index) => (
                        <li key={String(index)}>{note}</li>
                    ))}
                </ul>
            )}
            <p className="text-xs text-muted-foreground">
                {model.startBasis}; {model.trials}.{' '}
                {isSameEitherWay(model)
                    ? t('fromState.creditBasisSame')
                    : model.creditBasis}
            </p>
        </div>
    );
}

function detailItemsOf(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    model: AccountFromStateModel,
    hasSummaryAbove: boolean,
): readonly DetailListItem[] {
    const { milestone, nextPayout, value } = model;
    const isPossible = milestone.value.kind === MilestoneValueViewKind.Value;
    return [
        ...(hasSummaryAbove
            ? []
            : [
                  {
                      id: 'value-credit-free',
                      label: t('fromState.valueCreditFree'),
                      value: <EstimateText text={value.creditFree} />,
                  },
              ]),
        ...(hasOneAmount(value)
            ? []
            : [
                  {
                      id: 'value-credit-inclusive',
                      label: t('fromState.valueInclusive'),
                      value: <EstimateText text={value.creditInclusive} />,
                  },
              ]),
        ...(milestone.value.kind === MilestoneValueViewKind.Value
            ? [
                  {
                      id: 'milestone-value',
                      isLongText: !hasOneAmount(milestone.value),
                      label: milestone.label,
                      value: hasOneAmount(milestone.value) ? (
                          <EstimateText text={milestone.value.creditFree} />
                      ) : (
                          t('fromState.milestone.value', {
                              creditFree: milestone.value.creditFree,
                              inclusive: milestone.value.creditInclusive,
                          })
                      ),
                  },
                  {
                      id: 'milestone-gain',
                      info: t(`fromState.milestone.gainInfo.${milestone.kind}`),
                      label: t(`fromState.milestone.gain.${milestone.kind}`),
                      value: <EstimateText text={milestone.value.gain} />,
                  },
              ]
            : [
                  {
                      id: 'milestone-value',
                      isLongText: true,
                      label: milestone.label,
                      value: milestone.value.text,
                  },
              ]),
        ...(!isPossible || milestone.debited === null
            ? []
            : [
                  {
                      id: 'milestone-debited',
                      label: t('fromState.milestone.debited'),
                      value: milestone.debited,
                  },
              ]),
        ...(!isPossible || milestone.received === null
            ? []
            : [
                  {
                      id: 'milestone-received',
                      label: t('fromState.milestone.received'),
                      value: milestone.received,
                  },
              ]),
        ...(nextPayout === null
            ? []
            : [
                  ...(hasSummaryAbove
                      ? []
                      : nextPayoutItemsOf(t, toolsT, nextPayout)),
                  ...[
                      {
                          id: 'next-payout-sessions',
                          label: t('fromState.sessionTime'),
                          value: hasSummaryAbove
                              ? nextPayout.sessionDays
                              : null,
                      },
                      {
                          id: 'next-payout-breach',
                          label: t('fromState.breach'),
                          value: nextPayout.breachAtFirstPayout,
                      },
                      {
                          id: 'next-payout-reset-fee',
                          label: t('fromState.resetFees'),
                          value: nextPayout.resetFee,
                      },
                      {
                          id: 'next-payout-paying-trials',
                          label: t('fromState.payingTrials'),
                          value: nextPayout.payingTrials,
                      },
                  ].filter((item) => item.value !== null),
              ]),
    ];
}

function hasOneAmount({
    creditFree,
    creditInclusive,
}: AccountFromStateModel['value']): boolean {
    return creditFree === creditInclusive;
}

function isSameEitherWay({ milestone, value }: AccountFromStateModel): boolean {
    return (
        hasOneAmount(value) &&
        (milestone.value.kind !== MilestoneValueViewKind.Value ||
            hasOneAmount(milestone.value))
    );
}

function nextPayoutItemsOf(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    nextPayout: NonNullable<AccountFromStateModel['nextPayout']>,
): readonly DetailListItem[] {
    return [
        {
            id: 'next-payout-time',
            label: t('fromState.expectedTime'),
            value:
                nextPayout.sessionDays === null
                    ? nextPayout.calendarDays
                    : t('fromState.bothDays', {
                          days: nextPayout.calendarDays,
                          sessions: nextPayout.sessionDays,
                      }),
        },
        {
            id: 'next-payout-account-lost',
            label: t('fromState.accountLost'),
            value: (
                <FigureText
                    reason={toolsT('missingReason.accountLostChance')}
                    text={nextPayout.accountLostBeforePayout}
                />
            ),
        },
    ];
}
