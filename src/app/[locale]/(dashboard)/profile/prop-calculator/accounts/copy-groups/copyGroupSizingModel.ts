import { payoutBlockReasonText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutTexts';
import type { ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { exposureUnavailableText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountStateReasonText';
import { readinessOverridesOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import type { CopyGroupRow } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/copyGroups/copyGroupRows';
import {
    accountStatesForRows,
    ledgerOrDateFailure,
    type OverviewAccountRow,
    type OverviewPayoutRow,
    OverviewSectionStatus,
    type OverviewSnapshotRow,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/portfolioLoad';
import {
    type AccountExposureUnavailableReason,
    AccountStateKind,
    type CopyGroupExposure,
    type ExposureEntry,
    exposureOf,
    firmPayoutCounts,
    hasUnreadablePersonalRules,
    isActiveAccount,
    type LedgerEventRow,
    measuredRebuyLagFromStats,
    NO_FIRM_PAYOUT_COUNTS,
    PortfolioLedger,
    replacementStats,
} from '~/lib/prop-accounts';
import type { AccountsText } from '~/lib/prop-accounts/core';
import {
    DayStopRuleKind,
    findFirm,
    serializePlanId,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type CopyGroupPayoutCountBlock,
    copyGroupSizing,
    type CopyGroupSizingInput,
    type CopyGroupSizingMember,
    type CopyGroupSizingResult,
    CopyGroupSizingResultKind,
    type DailyProfitCap,
    DailyProfitCapKind,
    type DocumentedSizing,
    isSnapshotStale,
    type ReconstructedFundedOrEvalAccount,
    ReconstructedLiveKind,
    type RulebookParameters,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import type { EngineText } from '~/lib/prop-calculator/EngineText';

import {
    type CopyGroupSimulationMemberInput,
    type CopyGroupSimulationPlan,
    copyGroupSimulationPlanOf,
    type CopyGroupsText,
} from './copyGroupSimulationModel';

export type CopyGroupPositionSizing = NonNullable<
    CopyGroupSizingInput['positionSizing']
>;

export interface CopyGroupSizingSection {
    readonly asOf: string;
    readonly changedMembers: readonly CopyGroupMemberToCheck[];
    readonly exposure: CopyGroupExposure | null;
    readonly inputs: CopyGroupSizingInputs;
    readonly result: CopyGroupSizingResult;
    readonly simulation: CopyGroupSimulationPlan;
    readonly staleMembers: readonly StaleCopyGroupMember[];
    readonly unreadableMembers: readonly CopyGroupMemberToCheck[];
    readonly unsizedMembers: readonly UnsizedCopyGroupMember[];
}

interface CopyGroupSizingInputs {
    readonly leftOutLabels: readonly string[];
    readonly members: readonly CopyGroupSizingMember[];
    readonly rulebook: RulebookParameters;
    readonly simulationMembers: readonly CopyGroupSimulationMemberInput[];
}

interface StaleCopyGroupMember {
    readonly asOf: string;
    readonly label: string;
    readonly memberId: string;
    readonly stage: SizingStage;
}

interface CopyGroupMemberToCheck {
    readonly label: string;
    readonly memberId: string;
}

interface UnsizedCopyGroupMember {
    readonly label: string;
    readonly memberId: string;
    readonly reason: string;
}

export function bindingMemberIdsOf(
    result: CopyGroupSizingResult,
): readonly string[] {
    if (result.kind !== CopyGroupSizingResultKind.Sized) return [];
    const divergentAtFirstRung = new Set(
        result.divergences
            .filter((divergence) => divergence.rungIndex === 0)
            .map((divergence) => divergence.memberId),
    );
    return result.memberIds.filter((id) => !divergentAtFirstRung.has(id));
}

export function copyGroupPayoutCountBlockText(
    { format, t }: CopyGroupsText,
    toolText: ToolPagesText,
    engineText: EngineText,
    block: CopyGroupPayoutCountBlock,
    labelOf: (memberId: string) => string,
): string {
    return t('sizing.countBlock', {
        accounts: format.conjunctionList(block.memberIds.map(labelOf)),
        reason: payoutBlockReasonText(toolText, engineText, block.reason),
    });
}

export function copyGroupRuleTermsOf(
    text: CopyGroupsText,
    engineText: EngineText,
    sizing: DocumentedSizing,
): readonly string[] {
    const { format, t } = text;
    const { dailyProfitCap, maxTrades, profitCeiling, rungs, stopRule } =
        sizing;
    const isLadderShort = rungs.length < maxTrades;
    return [
        ...(dailyProfitCap === null
            ? []
            : [dailyProfitCapTermOf(text, dailyProfitCap)]),
        ...(profitCeiling === null
            ? []
            : [
                  t('terms.profitCeiling', {
                      amount: format.currency(profitCeiling.amount, 2),
                      constraint: engineText.t(
                          `advisor.sizing.constraint.${profitCeiling.constraint}`,
                      ),
                  }),
              ]),
        t('terms.maxTrades', { count: maxTrades, trades: String(maxTrades) }),
        ...(isLadderShort && stopRule.kind === DayStopRuleKind.None
            ? []
            : [stopRuleTermOf(text, stopRule)]),
        ...(isLadderShort
            ? [t('sizing.shortLadder', { count: rungs.length })]
            : []),
    ];
}

export function copyGroupSizingSectionsOf(
    text: CopyGroupsText,
    accountsText: AccountsText,
    engineText: EngineText,
    rulebook: RulebookParameters,
    userId: string,
    today: string,
    accounts: readonly OverviewAccountRow[],
    events: readonly LedgerEventRow[],
    payouts: readonly OverviewPayoutRow[],
    snapshots: readonly OverviewSnapshotRow[],
    groups: readonly CopyGroupRow[],
): ReadonlyMap<string, CopyGroupSizingSection> {
    const accountStates = accountStatesForRows(
        userId,
        today,
        accounts,
        events,
        payouts,
        snapshots,
        rulebook.live.cushionPercent,
    );
    const stateByAccountId = new Map(
        accountStates.map((entry) => [entry.accountId, entry]),
    );
    const accountById = new Map(
        accounts.map((account) => [account.id, account]),
    );
    const ledger = ledgerOrDateFailure(() => {
        const portfolio = PortfolioLedger.fromRows(userId, {
            accounts,
            events,
            fees: [],
            payouts,
        });
        return {
            firmCounts: firmPayoutCounts(portfolio, today),
            replacements: replacementStats(portfolio),
        };
    });
    const ledgerFigures =
        ledger.kind === OverviewSectionStatus.Ready ? ledger.value : null;
    const overrides = readinessOverridesOf(
        accounts,
        ledgerFigures?.firmCounts ?? NO_FIRM_PAYOUT_COUNTS,
    );
    const exposure = exposureOf(
        rulebook,
        accountStates.map((entry): ExposureEntry => {
            const account = accountById.get(entry.accountId);
            const override = overrides.get(entry.accountId);
            return {
                ...entry,
                accountPolicy:
                    entry.state.kind === AccountStateKind.Reconstructed
                        ? findFirm(entry.state.plan.id.firm)?.accountPolicy
                        : undefined,
                copyGroupId:
                    account !== undefined && isActiveAccount(account)
                        ? account.copyGroupId
                        : null,
                paidPayoutsSinceLastLiveAccount:
                    override?.paidPayoutsSinceLastLiveAccount ?? null,
                personalCaps: override?.policy.personalCaps,
                personalDll: override?.policy.personalDll ?? null,
            };
        }),
    );
    const unavailableByAccountId = new Map(
        exposure.unavailable.map((row) => [row.accountId, row.reason]),
    );

    const sections = new Map<string, CopyGroupSizingSection>();
    for (const group of groups) {
        const members: CopyGroupSizingMember[] = [];
        const memberDates: string[] = [];
        const simulationMembers: CopyGroupSimulationMemberInput[] = [];
        const staleMembers: StaleCopyGroupMember[] = [];
        const changedMembers: CopyGroupMemberToCheck[] = [];
        const unreadableMembers: CopyGroupMemberToCheck[] = [];
        const unsizedMembers: UnsizedCopyGroupMember[] = [];
        for (const member of group.members) {
            const state = stateByAccountId.get(member.id);
            const unavailable = unavailableByAccountId.get(member.id);
            if (
                unavailable !== undefined ||
                state?.state.kind !== AccountStateKind.Reconstructed ||
                state.state.latest.reconstructed.kind ===
                    ReconstructedLiveKind.Live
            ) {
                unsizedMembers.push({
                    label: member.label,
                    memberId: member.id,
                    reason: unsizedReasonOf(
                        text,
                        accountsText,
                        accountById.get(member.id),
                        unavailable,
                    ),
                });
                continue;
            }
            const row = accountById.get(member.id);
            if (row !== undefined && hasUnreadablePersonalRules(row)) {
                unreadableMembers.push({
                    label: member.label,
                    memberId: member.id,
                });
            }
            if (row?.planRulesChanged === true) {
                changedMembers.push({
                    label: member.label,
                    memberId: member.id,
                });
            }
            const account = state.state.latest.reconstructed;
            const { plan } = state.state;
            const { asOf } = state.state.latest;
            const override = overrides.get(member.id);
            memberDates.push(asOf);
            if (
                isSnapshotStale(
                    sizingStageOf(account),
                    asOf,
                    today,
                    rulebook.review.fundedStaleDays,
                )
            ) {
                staleMembers.push({
                    asOf,
                    label: member.label,
                    memberId: member.id,
                    stage: sizingStageOf(account),
                });
            }
            members.push({
                account,
                accountPolicy: findFirm(plan.id.firm)?.accountPolicy ?? null,
                id: member.id,
                label: member.label,
                paidPayoutsSinceLastLiveAccount:
                    override?.paidPayoutsSinceLastLiveAccount ?? null,
                personalCaps: override?.policy.personalCaps,
                personalDll: override?.policy.personalDll ?? null,
                personalRequestOverride:
                    override?.policy.payoutRequestOverride ?? null,
                personalRetainedCushion:
                    override?.policy.retainedCushionRequest ?? null,
            });
            simulationMembers.push({
                account,
                id: member.id,
                label: member.label,
                measuredRebuyLag:
                    ledgerFigures === null
                        ? null
                        : measuredRebuyLagFromStats(
                              ledgerFigures.replacements,
                              serializePlanId(plan.id),
                          ),
                override,
                plan,
            });
        }
        const inputs: CopyGroupSizingInputs = {
            leftOutLabels: unsizedMembers.map((member) => member.label),
            members,
            rulebook,
            simulationMembers,
        };
        sections.set(
            group.group.id,
            withPositionSizing(
                text,
                engineText,
                {
                    asOf: oldestDateOf(memberDates) ?? today,
                    changedMembers,
                    exposure:
                        exposure.groups.find(
                            (row) => row.copyGroupId === group.group.id,
                        ) ?? null,
                    inputs,
                    staleMembers,
                    unreadableMembers,
                    unsizedMembers,
                },
                null,
            ),
        );
    }
    return sections;
}

export function withPositionSizing(
    text: CopyGroupsText,
    engineText: EngineText,
    section: Omit<CopyGroupSizingSection, 'result' | 'simulation'>,
    positionSizing: CopyGroupPositionSizing | null,
): CopyGroupSizingSection {
    const { inputs } = section;
    const result = copyGroupSizing({
        members: inputs.members,
        positionSizing,
        rulebook: inputs.rulebook,
    });
    return {
        ...section,
        result,
        simulation: copyGroupSimulationPlanOf(text, engineText, {
            leftOutLabels: inputs.leftOutLabels,
            members: inputs.simulationMembers,
            result,
            rulebook: inputs.rulebook,
        }),
    };
}

function dailyProfitCapTermOf(
    { format, t }: CopyGroupsText,
    cap: DailyProfitCap,
): string {
    switch (cap.kind) {
        case DailyProfitCapKind.HardCeiling: {
            return t('terms.dailyCeiling', {
                amount: format.currency(cap.ceiling, 2),
            });
        }
        case DailyProfitCapKind.StopTrigger: {
            return t('terms.dailyTrigger', {
                amount: format.currency(cap.stopAfter, 2),
            });
        }
    }
}

function oldestDateOf(dates: readonly string[]): null | string {
    return dates.reduce<null | string>(
        (oldest, date) => (oldest === null || date < oldest ? date : oldest),
        null,
    );
}

function sizingStageOf(
    account: ReconstructedFundedOrEvalAccount,
): SizingStage.Eval | SizingStage.Funded {
    return account.kind === TradingPhase.Funded
        ? SizingStage.Funded
        : SizingStage.Eval;
}

function stopRuleTermOf(
    { format, t }: CopyGroupsText,
    rule: DocumentedSizing['stopRule'],
): string {
    switch (rule.kind) {
        case DayStopRuleKind.AfterKLosses: {
            return t('terms.stopRule.afterLosses', {
                count: rule.k,
                losses: String(rule.k),
            });
        }
        case DayStopRuleKind.AfterTarget: {
            return t('terms.stopRule.afterTarget', {
                amount: format.currency(rule.dollars, 2),
            });
        }
        case DayStopRuleKind.DayGreen: {
            return t('terms.stopRule.dayGreen');
        }
        case DayStopRuleKind.FirstWin: {
            return t('terms.stopRule.firstWin');
        }
        case DayStopRuleKind.None: {
            return t('terms.stopRule.none');
        }
    }
}

function unsizedReasonOf(
    { t }: CopyGroupsText,
    accountsText: AccountsText,
    account: OverviewAccountRow | undefined,
    reason: AccountExposureUnavailableReason | undefined,
): string {
    return reason === undefined
        ? t('sizing.stateUnknown')
        : exposureUnavailableText(accountsText, account, reason);
}
