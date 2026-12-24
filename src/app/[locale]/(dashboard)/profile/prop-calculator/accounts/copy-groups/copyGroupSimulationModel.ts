import {
    type CopyGroupWorkerMember,
    type CopyGroupWorkerRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/copyGroupWorkerMessages';
import {
    buildDocumentedSpec,
    type DocumentedSpecBuild,
    overviewPlanOptInsOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import {
    type MemberPersonalOverride,
    memberPolicyOverridesOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/personalRuleOptions';
import { errorMessage } from '~/lib/errorMessage';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';
import {
    CENTS_PER_DOLLAR,
    type Dollars,
    findFirm,
    type Plan,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    type Assumption,
    AssumptionBias,
    AssumptionKind,
    assumptionText,
    type CopyGroupSizingResult,
    CopyGroupSizingResultKind,
    DEFAULT_FUNDED_HORIZON_DAYS,
    DEFAULT_MAX_EVAL_DAYS,
    inputAssumption,
    type MeasuredRebuyLag,
    type ReconstructedFundedOrEvalAccount,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import { documentedLiveTransferHazard } from '~/lib/prop-calculator/advisor/policy';
import { startStateOf } from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type CopyGroupSimulationOutputs } from '~/lib/prop-calculator/simulator';

export enum CopyGroupSimulationPlanKind {
    Ready = 'ready',
    Unavailable = 'unavailable',
}

enum CopyGroupFigureKey {
    AllBustSameDay = 'all-bust-same-day',
    AnyBust = 'any-bust',
    DaysToFirstBust = 'days-to-first-bust',
    HorizonCredit = 'horizon-credit',
    RealizedPayout = 'realized-payout',
    ResetFees = 'reset-fees',
}

export interface CopyGroupSimulationMemberInput {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly id: string;
    readonly label: string;
    readonly measuredRebuyLag: MeasuredRebuyLag | null;
    readonly override: MemberPersonalOverride | undefined;
    readonly plan: Plan;
}

export type CopyGroupSimulationPlan =
    | {
          readonly assumptions: readonly Assumption[];
          readonly groupRisk: Dollars;
          readonly horizonDays: number;
          readonly kind: CopyGroupSimulationPlanKind.Ready;
          readonly leftOutLabels: readonly string[];
          readonly members: readonly CopyGroupSimulationPlanMember[];
          readonly request: CopyGroupWorkerRequest;
      }
    | {
          readonly kind: CopyGroupSimulationPlanKind.Unavailable;
          readonly reason: string;
      };

export interface CopyGroupSimulationPlanInput {
    readonly leftOutLabels: readonly string[];
    readonly members: readonly CopyGroupSimulationMemberInput[];
    readonly result: CopyGroupSizingResult;
    readonly rulebook: RulebookParameters;
}

export interface CopyGroupSimulationPlanMember {
    readonly id: string;
    readonly label: string;
}

export type CopyGroupsText = TextContext<'propAccountPages.copyGroups'>;

interface CopyGroupBuiltMember {
    readonly assumptions: readonly Assumption[];
    readonly member: CopyGroupWorkerMember;
}

interface CopyGroupFigureRow {
    readonly key: CopyGroupFigureKey;
    readonly label: string;
    readonly note: string;
    readonly value: string;
}

export const COPY_GROUP_SIMULATION_SEED = 42;
export const COPY_GROUP_SIMULATION_TRIALS = 5000;

export function copyGroupFigureRowsOf(
    { format, t }: CopyGroupsText,
    outputs: CopyGroupSimulationOutputs,
    horizonDays: number,
): readonly CopyGroupFigureRow[] {
    const rows: CopyGroupFigureRow[] = [
        {
            key: CopyGroupFigureKey.AnyBust,
            label: t('simulation.figure.any-bust.label'),
            note: t('simulation.figure.any-bust.note'),
            value: withStandardError(
                format.simulatedShare(outputs.pAnyBust.value, outputs.trials),
                shareErrorText(format, outputs.pAnyBust),
            ),
        },
        {
            key: CopyGroupFigureKey.AllBustSameDay,
            label: t('simulation.figure.all-bust-same-day.label'),
            note: t('simulation.figure.all-bust-same-day.note'),
            value: withStandardError(
                format.simulatedShare(
                    outputs.pAllBustSameDay.value,
                    outputs.trials,
                ),
                shareErrorText(format, outputs.pAllBustSameDay),
            ),
        },
        {
            key: CopyGroupFigureKey.RealizedPayout,
            label: t('simulation.figure.realized-payout.label'),
            note: t('simulation.figure.realized-payout.note', {
                days: String(horizonDays),
            }),
            value: withStandardError(
                format.currency(outputs.expectedRealizedGroupPayout.value),
                format.currency(
                    outputs.expectedRealizedGroupPayout.standardError,
                ),
            ),
        },
        {
            key: CopyGroupFigureKey.HorizonCredit,
            label: t('simulation.figure.horizon-credit.label'),
            note: t('simulation.figure.horizon-credit.note'),
            value: withStandardError(
                format.currency(outputs.expectedGroupHorizonCredit.value),
                format.currency(
                    outputs.expectedGroupHorizonCredit.standardError,
                ),
            ),
        },
    ];
    if (outputs.expectedGroupResetFees.value > 0) {
        rows.push({
            key: CopyGroupFigureKey.ResetFees,
            label: t('simulation.figure.reset-fees.label'),
            note: t('simulation.figure.reset-fees.note'),
            value: withStandardError(
                format.currency(outputs.expectedGroupResetFees.value),
                format.currency(outputs.expectedGroupResetFees.standardError),
            ),
        });
    }
    const firstBust = outputs.expectedDaysToFirstBustGivenBust;
    rows.push({
        key: CopyGroupFigureKey.DaysToFirstBust,
        label: t('simulation.figure.days-to-first-bust.label'),
        note: t('simulation.figure.days-to-first-bust.note'),
        value:
            firstBust === null
                ? t('simulation.noBust')
                : withStandardError(
                      daysText(format, firstBust.value),
                      firstBust.standardError === null
                          ? null
                          : daysText(format, firstBust.standardError),
                  ),
    });
    return rows;
}

export function copyGroupSimulationPlanOf(
    { t }: CopyGroupsText,
    engineText: EngineText,
    input: CopyGroupSimulationPlanInput,
): CopyGroupSimulationPlan {
    const { leftOutLabels, members, result, rulebook } = input;
    if (result.kind !== CopyGroupSizingResultKind.Sized) {
        return unavailable(result.rejection.message);
    }
    const groupRisk = result.sizing.rungs[0]?.risk;
    if (groupRisk === undefined) {
        return unavailable(t('simulation.noSize'));
    }
    const groupRiskCents = Math.round(groupRisk * CENTS_PER_DOLLAR);
    try {
        const built = members.map((member) =>
            workerMemberOf(member, rulebook, groupRiskCents),
        );
        return {
            assumptions: uniqueAssumptionsOf(engineText, [
                ...built.flatMap(({ assumptions }) => assumptions),
                ...unpricedLiveTransferAssumptionsOf(members, rulebook),
            ]),
            groupRisk,
            horizonDays: DEFAULT_FUNDED_HORIZON_DAYS,
            kind: CopyGroupSimulationPlanKind.Ready,
            leftOutLabels,
            members: members.map(({ id, label }) => ({ id, label })),
            request: {
                members: built.map(({ member }) => member),
                seed: COPY_GROUP_SIMULATION_SEED,
                trials: COPY_GROUP_SIMULATION_TRIALS,
            },
        };
    } catch (error) {
        return unavailable(errorMessage(error));
    }
}

function daysText(format: LocaleFormat, days: number): string {
    return `${format.fixed(days, 1)} d`;
}

function documentedSpecOf(
    member: CopyGroupSimulationMemberInput,
    rulebook: RulebookParameters,
    groupRiskCents: number,
): DocumentedSpecBuild {
    const { plan } = member;
    const { funded } = rulebook;
    return buildDocumentedSpec({
        accountPolicy: findFirm(plan.id.firm)?.accountPolicy,
        fundedHorizonDays: DEFAULT_FUNDED_HORIZON_DAYS,
        measuredRebuyLag: member.measuredRebuyLag,
        overrides: memberPolicyOverridesOf(member.override),
        plan,
        rulebook: {
            ...rulebook,
            funded: {
                ...funded,
                riskCents: groupRiskCents,
                takeProfitCents: Math.round(
                    (groupRiskCents * funded.takeProfitCents) /
                        funded.riskCents,
                ),
            },
        },
        run: {
            maxEvalDays: DEFAULT_MAX_EVAL_DAYS,
            seed: COPY_GROUP_SIMULATION_SEED,
            trials: COPY_GROUP_SIMULATION_TRIALS,
        },
    });
}

function shareErrorText(
    { percent }: LocaleFormat,
    share: CopyGroupSimulationOutputs['pAnyBust'],
): null | string {
    return share.standardError === 0 ? null : percent(share.standardError);
}

function unavailable(reason: string): CopyGroupSimulationPlan {
    return { kind: CopyGroupSimulationPlanKind.Unavailable, reason };
}

function uniqueAssumptionsOf(
    engineText: EngineText,
    assumptions: readonly Assumption[],
): readonly Assumption[] {
    const byText = new Map<string, Assumption>();
    for (const assumption of assumptions) {
        const text = assumptionText(engineText, assumption);
        if (!byText.has(text)) byText.set(text, assumption);
    }
    return byText.values().toArray();
}

function unpricedLiveTransferAssumptionsOf(
    members: readonly CopyGroupSimulationMemberInput[],
    rulebook: RulebookParameters,
): readonly Assumption[] {
    return members.some(
        ({ plan }) =>
            (documentedLiveTransferHazard(rulebook, plan.id.firm) ?? 0) > 0,
    )
        ? [
              inputAssumption(
                  AssumptionKind.LiveTransferHazardNotPriced,
                  AssumptionBias.Neutral,
              ),
          ]
        : [];
}

function withStandardError(
    value: string,
    standardError: null | string,
): string {
    return standardError === null ? value : `${value} (± ${standardError})`;
}

function workerMemberOf(
    member: CopyGroupSimulationMemberInput,
    rulebook: RulebookParameters,
    groupRiskCents: number,
): CopyGroupBuiltMember {
    const { plan } = member;
    const { assumptions, spec } = documentedSpecOf(
        member,
        rulebook,
        groupRiskCents,
    );
    return {
        assumptions,
        member: {
            firmId: plan.id.firm,
            id: member.id,
            optIns: overviewPlanOptInsOf(plan),
            planSerial: serializePlanId(plan.id),
            spec,
            start: startStateOf(plan, member.account),
        },
    };
}
