import { useMemo, useState } from 'react';

import { parsePositionSizeStop } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import {
    DEFAULT_ENTRY_INSTRUMENT,
    InstrumentStopEntry,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/InstrumentStopEntry';
import {
    RungTable,
    type RungTableRow,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/RungTable';
import type { CopyGroupRow } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import { DisclosureTrigger } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/DisclosureTrigger';
import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { InfoNote } from '~/components/InfoNote';
import { LoadingStatus } from '~/components/LoadingStatus';
import { MissingValue } from '~/components/MissingValue';
import { PanelSubheading } from '~/components/PanelSubheading';
import { knownCaption, StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Collapsible, CollapsibleContent } from '~/components/ui/collapsible';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type CopyGroupSizingRejection,
    CopyGroupSizingRejectionKind,
    type CopyGroupSizingResult,
    CopyGroupSizingResultKind,
    type DocumentedRung,
    LiveTriggerCoverage,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import type { EngineText } from '~/lib/prop-calculator/EngineText';

import { CopyGroupSimulationCard } from './CopyGroupSimulationCard';
import type { CopyGroupsText } from './copyGroupSimulationModel';
import {
    bindingMemberIdsOf,
    copyGroupPayoutCountBlockText,
    copyGroupRuleTermsOf,
    type CopyGroupSizingSection,
    withPositionSizing,
} from './copyGroupSizingModel';

export enum GroupSizingViewKind {
    Failed = 'failed',
    Pending = 'pending',
    Ready = 'ready',
}

export type GroupSizingView =
    | { readonly kind: GroupSizingViewKind.Failed }
    | { readonly kind: GroupSizingViewKind.Pending }
    | {
          readonly kind: GroupSizingViewKind.Ready;
          readonly section: CopyGroupSizingSection;
      };

const LAST_ROW_CLASS = 'flex min-h-10 items-center';

export function GroupNote({ note }: { readonly note: null | string }) {
    if (note === null || note === '') return null;
    return (
        <p
            className="m-0 text-sm whitespace-pre-line text-ink-muted"
            dir="auto"
        >
            {note}
        </p>
    );
}

export function GroupSizingSection({
    row,
    sizing,
}: {
    readonly row: CopyGroupRow;
    readonly sizing: GroupSizingView;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    if (sizing.kind === GroupSizingViewKind.Pending) {
        return <PendingGroupSizing />;
    }
    if (sizing.kind === GroupSizingViewKind.Failed) {
        return <InfoNote>{t('sizing.appearsOnceLoaded')}</InfoNote>;
    }
    return <ReadyGroupSizing row={row} section={sizing.section} />;
}

export function PendingGroupSizing() {
    const { t } = useText('propAccountPages.copyGroups');
    return (
        <>
            <LoadingStatus>{t('sizing.loading')}</LoadingStatus>
            <div aria-busy="true" className="flex flex-col gap-4">
                <StatStrip
                    isLoading
                    items={[
                        {
                            caption: '',
                            id: 'size',
                            info: '',
                            label: t('sizing.groupSize'),
                            value: null,
                        },
                        {
                            ...knownCaption(t('sizing.allAccounts')),
                            id: 'exposure',
                            info: '',
                            label: t('sizing.maxDailyLoss'),
                            value: null,
                        },
                    ]}
                />
                <div className={LAST_ROW_CLASS}>
                    <SkeletonText className="w-40" />
                </div>
            </div>
        </>
    );
}

function ReadyGroupSizing({
    row,
    section,
}: {
    readonly row: CopyGroupRow;
    readonly section: CopyGroupSizingSection;
}) {
    const text = useText('propAccountPages.copyGroups');
    const { format, t } = text;
    const toolText = useText('propToolPages');
    const engineText = useText('propEngine');
    const [instrument, setInstrument] = useState(DEFAULT_ENTRY_INSTRUMENT);
    const [stopInput, setStopInput] = useState('');
    const stopPoints = parsePositionSizeStop(stopInput);
    const sized = useMemo(
        () =>
            stopPoints === null
                ? section
                : withPositionSizing(text, engineText, section, {
                      instrument,
                      stopPoints,
                  }),
        [engineText, section, instrument, stopPoints, text],
    );
    const {
        asOf,
        changedMembers,
        exposure,
        result,
        staleMembers,
        unreadableMembers,
    } = section;
    const isFundedGroup =
        section.inputs.members.length > 0 &&
        section.inputs.members.every(
            (member) => member.account.kind === TradingPhase.Funded,
        );
    const labelOf = (memberId: string) =>
        row.members.find((member) => member.id === memberId)?.label ?? memberId;
    const namesOf = (memberIds: readonly string[]) =>
        format.conjunctionList(memberIds.map(labelOf));
    const [firstRung] =
        result.kind === CopyGroupSizingResultKind.Sized
            ? result.sizing.rungs
            : [];
    const isBlocked =
        changedMembers.length > 0 ||
        staleMembers.length > 0 ||
        unreadableMembers.length > 0;
    const hasNothingToSize = isBlocked || section.inputs.members.length === 0;
    const isSized =
        !hasNothingToSize &&
        firstRung !== undefined &&
        result.kind === CopyGroupSizingResultKind.Sized;
    const leftOutIds = exposure?.leftOutAccountIds ?? [];
    const share = exposure?.shareOfCushionAtRisk ?? null;
    return (
        <div className="flex flex-col gap-4">
            <StatStrip
                items={[
                    {
                        caption:
                            section.inputs.members.length === 0
                                ? t('sizing.notCalculated')
                                : t('sizing.balanceDate', {
                                      date: format.date(asOf),
                                  }),
                        id: 'size',
                        info: isSized ? (
                            <SizingNotes
                                result={result}
                                sizedBy={namesOf(bindingMemberIdsOf(result))}
                            />
                        ) : (
                            <>
                                <p>{t('sizing.lowestDecides')}</p>
                                {staleMembers.some(
                                    ({ stage }) => stage !== SizingStage.Funded,
                                ) && <p>{t('sizing.staleReason')}</p>}
                            </>
                        ),
                        label: t('sizing.groupSize'),
                        value: isSized ? (
                            format.currency(firstRung.risk, 2)
                        ) : (
                            <MissingValue />
                        ),
                    },
                    {
                        caption: t('sizing.allAccounts'),
                        id: 'exposure',
                        info: (
                            <>
                                <p>{t('sizing.exposureInfo')}</p>
                                {!hasNothingToSize && share !== null && (
                                    <p>
                                        {t('sizing.shareOfCushion', {
                                            share: format.percent(share),
                                        })}
                                    </p>
                                )}
                                {!hasNothingToSize && leftOutIds.length > 0 && (
                                    <p>
                                        {t('sizing.leftOut', {
                                            accounts: namesOf(leftOutIds),
                                            count: leftOutIds.length,
                                            members: String(leftOutIds.length),
                                        })}
                                    </p>
                                )}
                            </>
                        ),
                        label: t('sizing.maxDailyLoss'),
                        value:
                            hasNothingToSize || exposure === null ? (
                                <MissingValue />
                            ) : (
                                format.currency(exposure.maxDailyLoss, 2)
                            ),
                    },
                ]}
                label={t('sizing.label', { group: row.group.name })}
            />
            {!hasNothingToSize &&
                result.kind === CopyGroupSizingResultKind.Rejected && (
                    <RejectedSizing
                        labelOf={labelOf}
                        namesOf={namesOf}
                        rejection={result.rejection}
                    />
                )}
            {isSized &&
                result.payoutCountBlocks.map((block) => (
                    <StatusRow
                        key={block.firm}
                        title={copyGroupPayoutCountBlockText(
                            text,
                            toolText,
                            engineText,
                            block,
                            labelOf,
                        )}
                        tone={StatusTone.Warn}
                    />
                ))}
            {staleMembers.length > 0 && (
                <div className={LAST_ROW_CLASS}>
                    <EnterBalancesButton />
                </div>
            )}
            {isSized ? (
                <Collapsible>
                    <div className={LAST_ROW_CLASS}>
                        <DisclosureTrigger>
                            {t('sizing.more')}
                        </DisclosureTrigger>
                    </div>
                    <CollapsibleContent
                        className="flex flex-col gap-4 pt-4 data-[state=closed]:hidden"
                        forceMount
                    >
                        <GroupNote note={row.group.notes} />
                        <div className="flex flex-col gap-3">
                            <PanelSubheading>
                                {t('sizing.perAccount')}
                            </PanelSubheading>
                            <RungTable
                                label={t('sizing.ladderLabel', {
                                    group: row.group.name,
                                })}
                                rungs={rungTableRowsOf(
                                    engineText,
                                    result.sizing.rungs,
                                )}
                            />
                            <div className="flex flex-col gap-1 text-sm text-ink">
                                {copyGroupRuleTermsOf(
                                    text,
                                    engineText,
                                    result.sizing,
                                ).map((term, index) => (
                                    <p className="m-0" key={index}>
                                        {term}
                                    </p>
                                ))}
                            </div>
                        </div>
                        {isFundedGroup && (
                            <div className="flex flex-col gap-3 border-t border-line pt-4">
                                <PanelSubheading>
                                    {t('sizing.contractsTitle')}
                                </PanelSubheading>
                                <InstrumentStopEntry
                                    instrument={instrument}
                                    instrumentId={`copy-group-instrument-${row.group.id}`}
                                    onInstrumentChange={setInstrument}
                                    onStopInputChange={setStopInput}
                                    stopId={`copy-group-stop-${row.group.id}`}
                                    stopInput={stopInput}
                                />
                                {stopPoints === null ? (
                                    <p className="m-0 text-sm text-ink-muted">
                                        {t('sizing.contractsHint')}
                                    </p>
                                ) : (
                                    <StopSizing
                                        labelOf={labelOf}
                                        namesOf={namesOf}
                                        result={sized.result}
                                    />
                                )}
                            </div>
                        )}
                        <CopyGroupSimulationCard plan={sized.simulation} />
                    </CollapsibleContent>
                </Collapsible>
            ) : (
                <GroupNote note={row.group.notes} />
            )}
        </div>
    );
}

function RejectedSizing({
    labelOf,
    namesOf,
    rejection,
}: {
    readonly labelOf: (memberId: string) => string;
    readonly namesOf: (memberIds: readonly string[]) => string;
    readonly rejection: CopyGroupSizingRejection;
}) {
    const text = useText('propAccountPages.copyGroups');
    const engineText = useText('propEngine');
    return (
        <StatusRow
            detail={
                rejectionMemberLineOf(
                    text,
                    engineText,
                    rejection,
                    labelOf,
                    namesOf,
                ) ?? undefined
            }
            title={rejection.message}
            tone={StatusTone.Warn}
        />
    );
}

function rejectionMemberLineOf(
    { t }: CopyGroupsText,
    engineText: EngineText,
    rejection: CopyGroupSizingRejection,
    labelOf: (memberId: string) => string,
    namesOf: (memberIds: readonly string[]) => string,
): null | string {
    switch (rejection.kind) {
        case CopyGroupSizingRejectionKind.BelowOneContractAtStop: {
            return t('sizing.belowOneContract', {
                accounts: namesOf(rejection.memberIds),
            });
        }
        case CopyGroupSizingRejectionKind.LiveNotModeled:
        case CopyGroupSizingRejectionKind.MixedStage:
        case CopyGroupSizingRejectionKind.NoMembers: {
            return null;
        }
        case CopyGroupSizingRejectionKind.NoRungToday: {
            return rejection.stops
                .map(({ memberId, reason }) =>
                    t('sizing.memberStop', {
                        account: labelOf(memberId),
                        reason: engineText.t(
                            `advisor.sizing.dayStopReason.${reason}`,
                        ),
                    }),
                )
                .join(' ');
        }
    }
}

function rungTableRowsOf(
    engineText: EngineText,
    rungs: readonly DocumentedRung[],
): readonly RungTableRow[] {
    return rungs.map((rung) => ({
        cappedByText: rung.cappedBy.map((constraint) =>
            engineText.t(`advisor.sizing.constraint.${constraint}`),
        ),
        risk: rung.risk,
        runningLossAfter: rung.runningLossAfter,
        takeProfit: rung.takeProfit,
    }));
}

function SizingNotes({
    result,
    sizedBy,
}: {
    readonly result: Extract<
        CopyGroupSizingResult,
        { kind: CopyGroupSizingResultKind.Sized }
    >;
    readonly sizedBy: string;
}) {
    const { format, t } = useText('propAccountPages.copyGroups');
    return (
        <>
            <p>{t('sizing.lowestDecides')}</p>
            <p>{t('sizing.decidedBy', { accounts: sizedBy })}</p>
            {result.divergences.map((divergence) => (
                <p key={divergence.memberId}>
                    {t('sizing.divergence', {
                        account: divergence.memberLabel,
                        groupRisk: format.currency(divergence.groupRisk, 2),
                        ownRisk: format.currency(divergence.ownRisk, 2),
                        trade: String(divergence.rungIndex + 1),
                    })}
                </p>
            ))}
            {result.liveTriggerCoverage !== null && (
                <p>
                    {t(
                        result.liveTriggerCoverage ===
                            LiveTriggerCoverage.Enforced
                            ? 'sizing.liveTriggersEnforced'
                            : 'sizing.liveTriggersNotChecked',
                    )}
                </p>
            )}
            {result.payoutCountBlocks.length > 0 && (
                <p>{t('sizing.payoutCountConcurrent')}</p>
            )}
            {result.payoutCountNotChecked.length > 0 && (
                <p>{t('sizing.payoutCountNotChecked')}</p>
            )}
        </>
    );
}

function StopSizing({
    labelOf,
    namesOf,
    result,
}: {
    readonly labelOf: (memberId: string) => string;
    readonly namesOf: (memberIds: readonly string[]) => string;
    readonly result: CopyGroupSizingResult;
}) {
    const { format, t } = useText('propAccountPages.copyGroups');
    if (result.kind === CopyGroupSizingResultKind.Rejected) {
        return (
            <RejectedSizing
                labelOf={labelOf}
                namesOf={namesOf}
                rejection={result.rejection}
            />
        );
    }
    const { contractPlacement, sizing } = result;
    if (contractPlacement === null) return null;
    const riskPerContract = format.currency(
        contractPlacement.riskPerContract,
        2,
    );
    if (contractPlacement.isRefused) {
        return (
            <StatusRow
                detail={t('sizing.refusedDetail', { risk: riskPerContract })}
                title={t('sizing.refused')}
                tone={StatusTone.Warn}
            />
        );
    }
    const [firstRung] = sizing.rungs;
    return (
        <StatStrip
            items={[
                {
                    caption: t('sizing.contractsCaption', {
                        risk: riskPerContract,
                    }),
                    id: 'contracts',
                    label: t('sizing.contracts'),
                    value: format.count(contractPlacement.contracts),
                },
                ...(firstRung === undefined
                    ? []
                    : [
                          {
                              id: 'stop-risk',
                              label: t('sizing.groupSize'),
                              value: format.currency(firstRung.risk, 2),
                          },
                      ]),
            ]}
        />
    );
}
