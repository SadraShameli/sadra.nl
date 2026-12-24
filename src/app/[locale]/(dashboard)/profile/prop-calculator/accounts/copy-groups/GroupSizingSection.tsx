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
import { type CopyGroupRow } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import { ruleSourceListText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/ruleSourceText';
import { InfoNote } from '~/components/InfoNote';
import { StatStrip, type StatStripItem } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { useText } from '~/lib/i18n/useText';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type CopyGroupSizingRejection,
    CopyGroupSizingRejectionKind,
    type CopyGroupSizingResult,
    CopyGroupSizingResultKind,
    type DocumentedRung,
    LiveTriggerCoverage,
} from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { CopyGroupSimulationCard } from './CopyGroupSimulationCard';
import { type CopyGroupsText } from './copyGroupSimulationModel';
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

export function GroupSizingSection({
    row,
    sizing,
}: {
    readonly row: CopyGroupRow;
    readonly sizing: GroupSizingView;
}) {
    const { t } = useText('propAccountPages.copyGroups');
    if (sizing.kind === GroupSizingViewKind.Pending) {
        return (
            <InfoNote aria-busy="true" role="status">
                {t('sizing.loading')}
            </InfoNote>
        );
    }
    if (sizing.kind === GroupSizingViewKind.Failed) {
        return <InfoNote>{t('sizing.appearsOnceLoaded')}</InfoNote>;
    }
    return <ReadyGroupSizing row={row} section={sizing.section} />;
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
    const accountsText = useText('propAccounts');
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
        exposure,
        result,
        simulation,
        staleMembers,
        unreadableMembers,
        unsizedMembers,
    } = sized;
    const isFundedGroup =
        sized.inputs.members.length > 0 &&
        sized.inputs.members.every(
            (member) => member.account.kind === TradingPhase.Funded,
        );
    const labelOf = (memberId: string) =>
        row.members.find((member) => member.id === memberId)?.label ?? memberId;
    const namesOf = (memberIds: readonly string[]) =>
        format.conjunctionList(memberIds.map(labelOf));
    const memberLine =
        result.kind === CopyGroupSizingResultKind.Rejected
            ? rejectionMemberLineOf(
                  text,
                  engineText,
                  result.rejection,
                  labelOf,
                  namesOf,
              )
            : null;
    const [firstRung] =
        result.kind === CopyGroupSizingResultKind.Sized
            ? result.sizing.rungs
            : [];
    if (staleMembers.length > 0 || unreadableMembers.length > 0) {
        return (
            <div className="flex flex-col gap-3">
                {unreadableMembers.map((member) => (
                    <StatusRow
                        detail={accountsText.t(
                            'storedAccount.unreadablePersonalRules',
                        )}
                        key={member.memberId}
                        title={t('sizing.unreadableTitle', {
                            account: member.label,
                        })}
                        tone={StatusTone.Warn}
                    />
                ))}
                {staleMembers.map((member) => (
                    <StatusRow
                        detail={t('sizing.enterBalance', {
                            account: member.label,
                        })}
                        key={member.memberId}
                        title={t('sizing.staleTitle', {
                            account: member.label,
                            date: format.date(member.asOf),
                        })}
                        tone={StatusTone.Warn}
                    />
                ))}
                <UnsizedMembers members={unsizedMembers} />
            </div>
        );
    }
    const figures: StatStripItem[] = [];
    if (
        firstRung !== undefined &&
        result.kind === CopyGroupSizingResultKind.Sized
    ) {
        const sizedBy = namesOf(bindingMemberIdsOf(result));
        figures.push({
            caption: t('sizing.groupSizeCaption', {
                accounts: sizedBy,
                date: format.date(asOf),
            }),
            id: 'size',
            info: <SizingNotes result={result} />,
            label: t('sizing.groupSize'),
            value: format.currency(firstRung.risk, 2),
        });
    }
    if (exposure !== null) {
        figures.push({
            caption:
                exposure.shareOfCushionAtRisk === null
                    ? undefined
                    : t('sizing.shareOfCushion', {
                          share: format.percent(exposure.shareOfCushionAtRisk),
                      }),
            id: 'exposure',
            info: (
                <>
                    <p>{t('sizing.exposureInfo')}</p>
                    {exposure.leftOutAccountIds.length > 0 && (
                        <p>
                            {t('sizing.leftOut', {
                                accounts: namesOf(exposure.leftOutAccountIds),
                                count: exposure.leftOutAccountIds.length,
                                members: String(
                                    exposure.leftOutAccountIds.length,
                                ),
                            })}
                        </p>
                    )}
                </>
            ),
            label: t('sizing.maxDailyLoss'),
            value: format.currency(exposure.maxDailyLoss, 2),
        });
    }
    const placement =
        result.kind === CopyGroupSizingResultKind.Sized
            ? result.contractPlacement
            : null;
    if (placement !== null && !placement.isRefused) {
        figures.push({
            caption: t('sizing.contractsCaption', {
                risk: format.currency(placement.riskPerContract, 2),
            }),
            id: 'contracts',
            label: t('sizing.contracts'),
            value: String(placement.contracts),
        });
    }
    return (
        <div className="flex flex-col gap-4">
            {result.kind === CopyGroupSizingResultKind.Rejected && (
                <StatusRow
                    detail={memberLine ?? undefined}
                    title={result.rejection.message}
                    tone={StatusTone.Warn}
                />
            )}
            {figures.length > 0 && (
                <StatStrip
                    items={figures}
                    label={t('sizing.label', { group: row.group.name })}
                />
            )}
            {result.kind === CopyGroupSizingResultKind.Sized &&
                firstRung !== undefined && (
                    <>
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
                    </>
                )}
            {result.kind === CopyGroupSizingResultKind.Sized &&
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
            {placement?.isRefused === true && (
                <StatusRow
                    detail={t('sizing.refusedDetail', {
                        risk: format.currency(placement.riskPerContract, 2),
                    })}
                    title={t('sizing.refused')}
                    tone={StatusTone.Warn}
                />
            )}
            <UnsizedMembers members={unsizedMembers} />
            {(isFundedGroup || stopPoints !== null) && (
                <InstrumentStopEntry
                    instrument={instrument}
                    instrumentId={`copy-group-instrument-${row.group.id}`}
                    onInstrumentChange={setInstrument}
                    onStopInputChange={setStopInput}
                    stopId={`copy-group-stop-${row.group.id}`}
                    stopInput={stopInput}
                />
            )}
            <CopyGroupSimulationCard plan={simulation} />
        </div>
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
}: {
    readonly result: Extract<
        CopyGroupSizingResult,
        { kind: CopyGroupSizingResultKind.Sized }
    >;
}) {
    const { format, t } = useText('propAccountPages.copyGroups');
    const engineText = useText('propEngine');
    return (
        <>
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
            {result.sizing.assumptions.length > 0 && (
                <p>
                    {result.sizing.assumptions
                        .map((assumption) =>
                            engineText.t(
                                `advisor.assumption.sizing.${assumption}`,
                            ),
                        )
                        .join(' ')}
                </p>
            )}
            {result.sizing.sources.length > 0 && (
                <p>
                    {t('sizing.source', {
                        sources: ruleSourceListText(
                            engineText,
                            result.sizing.sources,
                        ),
                    })}
                </p>
            )}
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

function UnsizedMembers({
    members,
}: {
    readonly members: CopyGroupSizingSection['unsizedMembers'];
}) {
    const { t } = useText('propAccountPages.copyGroups');
    if (members.length === 0) return null;
    return (
        <>
            {members.map((member) => (
                <StatusRow
                    detail={`${member.reason}.`}
                    key={member.memberId}
                    title={t('sizing.unsizedTitle', { account: member.label })}
                    tone={StatusTone.Neutral}
                />
            ))}
        </>
    );
}
