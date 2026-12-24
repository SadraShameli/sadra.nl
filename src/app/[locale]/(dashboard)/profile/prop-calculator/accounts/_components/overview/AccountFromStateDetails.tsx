import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { DetailList, type DetailListItem } from '~/components/DetailList';
import { useText } from '~/lib/i18n/useText';

import {
    type AccountFromStateModel,
    MilestoneValueViewKind,
} from './accountFromStateModel';
import { type OverviewText } from './OverviewText';

export function AccountFromStateDetails({
    model,
}: {
    readonly model: AccountFromStateModel;
}) {
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { milestone } = model;
    return (
        <div className="flex flex-col gap-3">
            <DetailList items={detailItemsOf(t, toolsT, model)} />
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
                {model.startBasis}; {model.trials}. {model.creditBasis}
            </p>
        </div>
    );
}

function detailItemsOf(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    model: AccountFromStateModel,
): readonly DetailListItem[] {
    const { milestone, nextPayout, value } = model;
    return [
        {
            id: 'value-credit-free',
            label: t('fromState.valueCreditFree'),
            value: value.creditFree,
        },
        {
            id: 'value-credit-inclusive',
            label: t('fromState.valueInclusive'),
            value: value.creditInclusive,
        },
        ...(milestone.value.kind === MilestoneValueViewKind.Value
            ? [
                  {
                      id: 'milestone-value',
                      label: milestone.label,
                      value: t('fromState.milestone.value', {
                          creditFree: milestone.value.creditFree,
                          inclusive: milestone.value.creditInclusive,
                      }),
                  },
                  {
                      id: 'milestone-gain',
                      label: t('fromState.milestone.gain'),
                      value: milestone.value.gain,
                  },
              ]
            : [
                  {
                      id: 'milestone-value',
                      label: milestone.label,
                      value: milestone.value.text,
                  },
              ]),
        ...(milestone.debited === null
            ? []
            : [
                  {
                      id: 'milestone-debited',
                      label: t('fromState.milestone.debited'),
                      value: milestone.debited,
                  },
              ]),
        ...(milestone.received === null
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
                  {
                      id: 'next-payout-time',
                      label: t('fromState.expectedTime'),
                      value: `${nextPayout.calendarDays}; ${nextPayout.sessionDays}`,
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
              ]),
    ];
}
