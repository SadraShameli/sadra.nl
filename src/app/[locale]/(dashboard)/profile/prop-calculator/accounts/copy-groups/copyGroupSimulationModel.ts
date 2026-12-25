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
    readonly margin: null | string;
    readonly note: string;
    readonly value: string;
}

const SMALLEST_SHOWN_MARGIN = 0.0005;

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
            margin: shareErrorText(format, outputs.pAnyBust),
            note: t('simulation.figure.any-bust.note'),
            value: format.simulatedShare(
                outputs.pAnyBust.value,
                outputs.trials,
            ),
        },
        {
            key: CopyGroupFigureKey.AllBustSameDay,
            label: t('simulation.figure.all-bust-same-day.label'),
            margin: shareErrorText(format, outputs.pAllBustSameDay),
            note: t('simulation.figure.all-bust-same-day.note'),
            value: format.simulatedShare(
                outputs.pAllBustSameDay.value,
                outputs.trials,
            ),
        },
        {
            key: CopyGroupFigureKey.RealizedPayout,
            label: t('simulation.figure.realized-payout.label', {
                days: String(horizonDays),
            }),
            margin: format.currency(
                outputs.expectedRealizedGroupPayout.standardError,
            ),
            note: t('simulation.figure.realized-payout.note'),
            value: format.currency(outputs.expectedRealizedGroupPayout.value),
        },
        {
            key: CopyGroupFigureKey.HorizonCredit,
            label: t('simulation.figure.horizon-credit.label'),
            margin: format.currency(
                outputs.expectedGroupHorizonCredit.standardError,
            ),
            note: t('simulation.figure.horizon-credit.note'),
            value: format.currency(outputs.expectedGroupHorizonCredit.value),
        },
    ];
    if (outputs.expectedGroupResetFees.value > 0) {
        rows.push({
            key: CopyGroupFigureKey.ResetFees,
            label: t('simulation.figure.reset-fees.label'),
            margin: format.currency(
                outputs.expectedGroupResetFees.standardError,
            ),
            note: t('simulation.figure.reset-fees.note'),
            value: format.currency(outputs.expectedGroupResetFees.value),
        });
    }
    const firstBust = outputs.expectedDaysToFirstBustGivenBust;
    rows.push({
        key: CopyGroupFigureKey.DaysToFirstBust,
        label: t('simulation.figure.days-to-first-bust.label'),
        margin:
            firstBust?.standardError == null
                ? null
                : format.number(firstBust.standardError, 1),
        note: t('simulation.figure.days-to-first-bust.note'),
        value:
            firstBust === null
                ? t('simulation.noBust')
                : format.days(Math.round(firstBust.value)),
    });
    return rows;
}

export function copyGroupPendingFigures(
    { t }: CopyGroupsText,
    horizonDays: number,
): readonly Pick<CopyGroupFigureRow, 'key' | 'label'>[] {
    return [
        {
            key: CopyGroupFigureKey.AnyBust,
            label: t('simulation.figure.any-bust.label'),
        },
        {
            key: CopyGroupFigureKey.AllBustSameDay,
            label: t('simulation.figure.all-bust-same-day.label'),
        },
        {
            key: CopyGroupFigureKey.RealizedPayout,
            label: t('simulation.figure.realized-payout.label', {
                days: String(horizonDays),
            }),
        },
        {
            key: CopyGroupFigureKey.HorizonCredit,
            label: t('simulation.figure.horizon-credit.label'),
        },
        {
            key: CopyGroupFigureKey.DaysToFirstBust,
            label: t('simulation.figure.days-to-first-bust.label'),
        },
    ];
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
    const { standardError } = share;
    return standardError < SMALLEST_SHOWN_MARGIN
        ? null
        : percent(standardError);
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
