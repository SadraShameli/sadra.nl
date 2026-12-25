import {
    type DocumentedRunFigures,
    OverviewOutcomeKind,
    type OverviewRequest,
    overviewRequestGroupOf,
    overviewRequestKey,
    OverviewRequestKind,
    overviewRequestsFor,
    type OverviewResult,
    type PayoutSizeOptimumFigures,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import { PENDING_FIGURE } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { groupFailureOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { type OverviewEngine } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { estimateCurrency } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/uncertainText';
import { ruleSourceListText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/ruleSourceText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { type TextContext } from '~/lib/i18n/Translator';
import {
    isNextSlotHourKeyAvailable,
    type NextSlotAllocation,
    nextSlotAllocation,
    type NextSlotCandidate,
    nextSlotCandidatePlans,
    NextSlotEngineKind,
    type NextSlotEngineSlot,
    NextSlotExclusionReason,
    type NextSlotFigures,
    NextSlotListingKind,
    type NextSlotMonthlyFigure,
    type NextSlotNotRankedRow,
    type NextSlotOptimumFigure,
    nextSlotPlansNeedingOptimum,
    type NextSlotRankedRow,
    NextSlotScaleMark,
    NextSlotSortKey,
    type PortfolioLedger,
    replacementStats,
} from '~/lib/prop-accounts';
import { bankrollOf, scaleGateFromLedger } from '~/lib/prop-accounts/bankroll';
import { type AccountsText } from '~/lib/prop-accounts/core';
import { accountsPartText } from '~/lib/prop-accounts/core';
import { nextSlotDisclosureText } from '~/lib/prop-accounts/planning';
import {
    CENTS_PER_DOLLAR,
    NO_PLAN_OPT_INS,
    serializePlanId,
} from '~/lib/prop-calculator';
import {
    labelledAssumptionLines,
    LifetimePayoutCapBasis,
    type MeasuredRebuyLag,
    RebuyLagBasis,
    type RulebookParameters,
    RuleSource,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import { chooseObjective } from '~/lib/prop-calculator/advisor/actions';
import { LOSS_RISK_DRAWS } from '~/lib/prop-calculator/economics';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

export interface NextSlotListedFirmGroup {
    readonly firm: string;
    readonly key: string;
    readonly plans: readonly NextSlotListedViewRow[];
    readonly reasons: readonly string[];
}

export interface NextSlotModel {
    readonly allocation: NextSlotAllocation;
    readonly assumptions: readonly string[];
    readonly automaticObjective: SizingObjective;
    readonly capacityNote: null | string;
    readonly computed: number;
    readonly disclosures: readonly string[];
    readonly engineFailure: null | string;
    readonly excluded: readonly NextSlotListedFirmGroup[];
    readonly isHourKeyAvailable: boolean;
    readonly isProvisional: boolean;
    readonly objective: SizingObjective;
    readonly objectiveChoiceNote: null | string;
    readonly objectiveFallbackNote: null | string;
    readonly objectiveNotAppliedNote: null | string;
    readonly pending: readonly NextSlotListedFirmGroup[];
    readonly ranked: readonly NextSlotRankedViewRow[];
    readonly refused: readonly NextSlotListedFirmGroup[];
    readonly requested: number;
    readonly sortKey: NextSlotSortKey;
    readonly sortNote: string;
    readonly unverified: readonly NextSlotListedFirmGroup[];
}

export interface NextSlotModelInputs {
    readonly engine: OverviewEngine;
    readonly ledger: PortfolioLedger;
    readonly objective?: SizingObjective;
    readonly requests: readonly OverviewRequest[];
    readonly rulebook: RulebookParameters;
    readonly sortKey?: NextSlotSortKey;
    readonly today: string;
    readonly trades: number;
}

export interface NextSlotRankedViewRow {
    readonly allocatable: string;
    readonly batchLoss: string;
    readonly capacityNote: null | string;
    readonly creditFree: string;
    readonly cycleNet: string;
    readonly documentedNet: string;
    readonly documentedRank: string;
    readonly firm: string;
    readonly freeSlots: string;
    readonly key: string;
    readonly labels: readonly string[];
    readonly liveTransferNotes: readonly string[];
    readonly minimumNote: null | string;
    readonly nonPositiveNote: null | string;
    readonly noPayout: string;
    readonly notes: readonly string[];
    readonly optimumBust: string;
    readonly optimumCreditFree: string;
    readonly optimumNet: string;
    readonly optimumNote: null | string;
    readonly optimumRank: string;
    readonly optimumRequest: string;
    readonly perScreenHour: string;
    readonly plan: string;
    readonly policySensitiveNote: null | string;
    readonly rank: string;
    readonly ranking: NextSlotRankedRow;
    readonly request: string;
    readonly scaleNote: null | string;
    readonly sizing: string;
}

export type NextSlotText = TextContext<'propAccountPages.nextSlot'>;

interface ListedFirmRows {
    readonly firmName: string;
    readonly rows: readonly NextSlotNotRankedRow[];
}

interface NextSlotListedViewRow {
    readonly documentedNet: string;
    readonly key: string;
    readonly plan: string;
    readonly reasons: readonly string[];
}

const REQUEST_KINDS: ReadonlySet<OverviewRequestKind> = new Set([
    OverviewRequestKind.DocumentedRun,
    OverviewRequestKind.PayoutSizeOptimum,
]);

export function nextSlotModelOf(
    text: NextSlotText,
    accountsText: AccountsText,
    engineText: EngineText,
    inputs: NextSlotModelInputs,
): NextSlotModel {
    const { engine, ledger, requests, rulebook, sortKey, today, trades } =
        inputs;
    const { t } = text;
    const bySerial = requestsBySerial(requests);
    const candidates = nextSlotCandidatePlans().map(
        ({ firm, plan }): NextSlotCandidate => {
            const serial = serializePlanId(plan.id);
            const documentedRequest = bySerial
                .get(serial)
                ?.get(OverviewRequestKind.DocumentedRun);
            return {
                documented: slotOf(
                    text,
                    engine,
                    documentedRequest,
                    documentedFiguresOf,
                    {
                        kind: NextSlotEngineKind.Failed,
                        reason: t('missingRequest'),
                    },
                ),
                enginePolicy: enginePolicyOf(documentedRequest, serial),
                firm,
                optimum: slotOf(
                    text,
                    engine,
                    bySerial
                        .get(serial)
                        ?.get(OverviewRequestKind.PayoutSizeOptimum),
                    optimumFiguresOf,
                    { kind: NextSlotEngineKind.NotRequested },
                ),
                plan,
            };
        },
    );
    const availableCents =
        ledger.transfers.length > 0
            ? bankrollOf(ledger, today).availableCents
            : null;
    const automaticObjective = chooseObjective(
        availableCents,
        rulebook.bankroll,
    );
    const isRuinFirstWithoutBankroll =
        inputs.objective === SizingObjective.RuinFirst &&
        availableCents === null;
    const isChosen =
        inputs.objective !== undefined && !isRuinFirstWithoutBankroll;
    const objective = isRuinFirstWithoutBankroll
        ? SizingObjective.MonthlyNet
        : (inputs.objective ?? automaticObjective);
    const allocation = nextSlotAllocation({
        availableCents,
        bankroll: rulebook.bankroll,
        candidates,
        ledger,
        objective,
        requestedPayoutDollars: rulebook.payout.requestCents / CENTS_PER_DOLLAR,
        scaleGate: scaleGateFromLedger(ledger, today, rulebook.samples, trades),
        sortKey,
        today,
    });
    const isHourKeyAvailable = isNextSlotHourKeyAvailable(rulebook.bankroll);
    const computed = requests.filter((request) =>
        engine.outcomes.has(overviewRequestKey(request)),
    ).length;
    return {
        allocation,
        assumptions: assumptionsOf(
            text,
            engineText,
            rulebook,
            requests,
            allocation.hardRule2MinCushion,
        ),
        automaticObjective,
        capacityNote: capacityNoteOf(text, allocation),
        computed,
        disclosures: [
            rankingBasisNoteOf(text, objective, allocation.sortKey),
            ...allocation.disclosures.map((disclosure) =>
                nextSlotDisclosureText(accountsText, engineText, disclosure),
            ),
        ],
        engineFailure: engineFailureOf(engine, requests),
        excluded: listedOf(
            text,
            accountsText,
            allocation,
            NextSlotListingKind.Excluded,
        ),
        isHourKeyAvailable,
        isProvisional: computed < requests.length,
        objective,
        objectiveChoiceNote: objectiveChoiceNoteOf(
            text,
            engineText,
            objective,
            automaticObjective,
            isChosen,
        ),
        objectiveFallbackNote: isRuinFirstWithoutBankroll
            ? t('objective.needsBankroll')
            : null,
        objectiveNotAppliedNote: objectiveNotAppliedNoteOf(
            text,
            engineText,
            objective,
            allocation.sortKey,
        ),
        pending: listedOf(
            text,
            accountsText,
            allocation,
            NextSlotListingKind.Pending,
        ),
        ranked: allocation.ranked.map((row) =>
            rankedViewRowOf(
                text,
                engineText,
                row,
                allocation,
                liveTransferNotesOf(
                    text,
                    engineText,
                    engine,
                    bySerial.get(row.planSerial),
                ),
            ),
        ),
        refused: listedOf(
            text,
            accountsText,
            allocation,
            NextSlotListingKind.Refused,
        ),
        requested: requests.length,
        sortKey: allocation.sortKey,
        sortNote: sortNoteOf(text, allocation.sortKey, isHourKeyAvailable),
        unverified: listedOf(
            text,
            accountsText,
            allocation,
            NextSlotListingKind.Unverified,
        ),
    };
}

export function nextSlotRequestsOf(
    ledger: PortfolioLedger,
    rulebook: RulebookParameters,
    today: string,
): readonly OverviewRequest[] {
    const refs = nextSlotCandidatePlans();
    const measuredRebuyLag = sharedRebuyLagOf(ledger);
    const requests = overviewRequestsFor(
        refs.map(({ firm, plan }) => ({
            firmId: firm.id,
            measuredRebuyLag,
            optIns: NO_PLAN_OPT_INS,
            planSerial: serializePlanId(plan.id),
        })),
        rulebook,
    );
    const bySerial = requestsBySerial(requests);
    const needing = nextSlotPlansNeedingOptimum({
        candidates: refs.flatMap(({ firm, plan }) => {
            const enginePolicy = bySerial
                .get(serializePlanId(plan.id))
                ?.get(OverviewRequestKind.DocumentedRun)?.spec.enginePolicy;
            return enginePolicy === undefined
                ? []
                : { enginePolicy, firm, plan };
        }),
        ledger,
        today,
    });
    return requests.filter(
        (request) =>
            request.kind !== OverviewRequestKind.PayoutSizeOptimum ||
            needing.has(request.planSerial),
    );
}

function assumptionsOf(
    text: NextSlotText,
    engineText: EngineText,
    rulebook: RulebookParameters,
    requests: readonly OverviewRequest[],
    hardRule2MinCushion: number,
): readonly string[] {
    const first = requests.find(
        (request) => request.kind === OverviewRequestKind.DocumentedRun,
    );
    const { format, t } = text;
    const { funded, payout, strategy } = rulebook;
    const dollarsOf = (cents: number) =>
        format.currency(cents / CENTS_PER_DOLLAR);
    const lines = [
        t('assumptions.strategy', {
            rr: format.exact(strategy.rr),
            trades: String(strategy.tradesPerDayMax),
            winRate: format.exactPercent(strategy.winrate),
        }),
        t('assumptions.funded', {
            risk: dollarsOf(funded.riskCents),
            stopRule: t(`assumptions.stopRule.${funded.stopRule.kind}`),
            takeProfit: dollarsOf(funded.takeProfitCents),
            trades: String(funded.tradesPerDayMax),
        }),
        t('assumptions.evalSizing', {
            mode: t(`assumptions.evalMode.${rulebook.eval.mode}`),
        }),
        t('assumptions.payoutRule', {
            cushion: dollarsOf(payout.retainedCushionCents),
            minimumCushion: format.currency(hardRule2MinCushion),
            minimumRule: engineText.t(
                `advisor.rulebook.ruleSource.${RuleSource.HardRule2}`,
            ),
            request: dollarsOf(payout.requestCents),
            sources: ruleSourceListText(engineText, [
                RuleSource.PayoutSize,
                RuleSource.HardRule2,
            ]),
        }),
    ];
    if (first === undefined) return lines;
    const { enginePolicy, run } = first.spec;
    return [
        ...lines,
        t('assumptions.run', {
            evalDays: String(run.maxEvalDays),
            fundedDays: String(enginePolicy.fundedHorizonDays),
            seed: String(run.seed),
            trials: format.count(run.trials),
        }),
        enginePolicy.commissionPerRoundTrip === 0
            ? t('assumptions.commissionZero')
            : t('assumptions.commission', {
                  amount: format.currency(enginePolicy.commissionPerRoundTrip),
              }),
        rebuyLagNoteOf(text, enginePolicy),
    ];
}

function capacityNoteOf(
    { t }: NextSlotText,
    allocation: NextSlotAllocation,
): null | string {
    const { capacity } = allocation;
    return capacity === null
        ? null
        : t('capacity', {
              limit: String(capacity.limit),
              remaining: String(capacity.remaining),
              used: String(capacity.activeUnits),
          });
}

function cushionLabelOf(
    { format, t }: NextSlotText,
    figure: NextSlotMonthlyFigure,
): string {
    const amount = format.currency(figure.retainedCushion);
    return figure.requestedCushion === figure.retainedCushion
        ? t('label.retainedCushion', { amount })
        : t('label.retainedCushionRaised', {
              amount,
              requested: format.currency(figure.requestedCushion),
          });
}

function documentedFiguresOf(
    result: OverviewResult,
): DocumentedRunFigures | null {
    return result.kind === OverviewRequestKind.DocumentedRun
        ? result.figures
        : null;
}

function engineFailureOf(
    engine: OverviewEngine,
    requests: readonly OverviewRequest[],
): null | string {
    const groups = new Set(
        requests.map((request) => overviewRequestGroupOf(request)),
    );
    for (const group of groups) {
        const failure = groupFailureOf(engine, group);
        if (failure !== null) return failure;
    }
    return null;
}

function enginePolicyOf(
    request: OverviewRequest | undefined,
    serial: string,
): NextSlotCandidate['enginePolicy'] {
    if (request === undefined) {
        throw new Error(
            `nextSlotModel: no documented-run request was built for plan ${serial}`,
        );
    }
    return request.spec.enginePolicy;
}

function lifetimeCapLabel(
    { t }: NextSlotText,
    figures: NextSlotFigures,
): string {
    switch (figures.lifetimeCapBasis) {
        case LifetimePayoutCapBasis.LiveTriggersNotChecked: {
            return t('label.liveTriggersNotChecked');
        }
        case LifetimePayoutCapBasis.VerifiedCountTrigger: {
            return t('label.lifetimeCap', {
                payouts: String(figures.lifetimePayoutCapOverride ?? 0),
            });
        }
        case LifetimePayoutCapBasis.VerifiedNoCountTrigger: {
            return t('label.noCountTrigger');
        }
    }
}

function listedFirmGroupOf(
    { format }: NextSlotText,
    accountsText: AccountsText,
    key: string,
    { firmName, rows }: ListedFirmRows,
): NextSlotListedFirmGroup {
    const details = rows.map((row) =>
        row.reasons
            .filter(
                (reason) =>
                    reason.reason !== NextSlotExclusionReason.EnginePending,
            )
            .map((reason) => accountsPartText(accountsText, reason.detail)),
    );
    const shared = new Set(
        (details[0] ?? []).filter((detail) =>
            details.every((rowDetails) => rowDetails.includes(detail)),
        ),
    );
    return {
        firm: firmName,
        key,
        plans: rows.map((row, index) => ({
            documentedNet:
                row.figures === null
                    ? row.reasons.some(
                          (reason) =>
                              reason.reason ===
                              NextSlotExclusionReason.EnginePending,
                      )
                        ? PENDING_FIGURE
                        : format.notApplicable
                    : estimateCurrency(
                          format,
                          row.figures.documented.creditInclusive,
                      ),
            key: row.planSerial,
            plan: row.planLabel,
            reasons: (details[index] ?? [])
                .filter((detail) => !shared.has(detail))
                .map((detail) => sentenceOf(detail)),
        })),
        reasons: [...shared].map((detail) => sentenceOf(detail)),
    };
}

function listedOf(
    text: NextSlotText,
    accountsText: AccountsText,
    allocation: NextSlotAllocation,
    kind: NextSlotListingKind,
): readonly NextSlotListedFirmGroup[] {
    const byFirm = new Map<string, ListedFirmRows>();
    for (const row of allocation.notRanked) {
        if (row.kind !== kind) continue;
        const group = byFirm.get(row.firmId) ?? {
            firmName: row.firmName,
            rows: [],
        };
        byFirm.set(row.firmId, { ...group, rows: [...group.rows, row] });
    }
    return [...byFirm].map(([key, group]) =>
        listedFirmGroupOf(text, accountsText, key, group),
    );
}

function liveTransferNotesOf(
    { t }: NextSlotText,
    engineText: EngineText,
    engine: OverviewEngine,
    kinds: ReadonlyMap<OverviewRequestKind, OverviewRequest> | undefined,
): readonly string[] {
    const documented = succeededFiguresOf(
        engine,
        kinds?.get(OverviewRequestKind.DocumentedRun),
        documentedFiguresOf,
    );
    const optimum = succeededFiguresOf(
        engine,
        kinds?.get(OverviewRequestKind.PayoutSizeOptimum),
        optimumFiguresOf,
    );
    return [
        ...labelledAssumptionLines(
            engineText,
            t('label.documentedPolicy'),
            documented?.liveTransfer,
        ),
        ...labelledAssumptionLines(
            engineText,
            t('label.documentedPolicy'),
            documented?.cumulativePayoutTrigger,
        ),
        ...labelledAssumptionLines(
            engineText,
            t('label.payoutSizeOptimum'),
            optimum?.liveTransfer,
        ),
        ...labelledAssumptionLines(
            engineText,
            t('label.payoutSizeOptimum'),
            optimum?.cumulativePayoutTrigger,
        ),
    ];
}

function monthlyFigureText(
    { format }: NextSlotText,
    figure: NextSlotMonthlyFigure | NextSlotOptimumFigure | null,
): {
    readonly creditFree: string;
    readonly creditInclusive: string;
    readonly requestSize: string;
} {
    return figure === null
        ? {
              creditFree: format.notApplicable,
              creditInclusive: format.notApplicable,
              requestSize: format.notApplicable,
          }
        : {
              creditFree: estimateCurrency(format, figure.creditFree),
              creditInclusive: estimateCurrency(format, figure.creditInclusive),
              requestSize: format.currency(figure.requestSize),
          };
}

function nonPositiveNoteOf(
    { t }: NextSlotText,
    row: NextSlotRankedRow,
): null | string {
    if (row.isNonPositiveExpectedValue) return t('note.nonPositiveCycle');
    return row.limitedBy === NextSlotExclusionReason.NonPositiveExpectedValue
        ? t('note.nonPositiveMonthly')
        : null;
}

function objectiveChoiceNoteOf(
    { t }: NextSlotText,
    engineText: EngineText,
    objective: SizingObjective,
    automatic: SizingObjective,
    isChosen: boolean,
): null | string {
    if (isChosen) {
        return automatic === objective
            ? t('objective.chosen')
            : t('objective.chosenOverAutomatic', {
                  objective: engineText.t(
                      `advisor.objective.label.${automatic}`,
                  ),
              });
    }
    return objective === SizingObjective.RuinFirst
        ? t('objective.automatic')
        : null;
}

function objectiveNotAppliedNoteOf(
    { t }: NextSlotText,
    engineText: EngineText,
    objective: SizingObjective,
    sortKey: NextSlotSortKey,
): null | string {
    switch (sortKey) {
        case NextSlotSortKey.Hour: {
            return objective === SizingObjective.MonthlyNet
                ? null
                : t('objective.notApplied', {
                      objective: engineText.t(
                          `advisor.objective.label.${objective}`,
                      ),
                  });
        }
        case NextSlotSortKey.Objective: {
            return null;
        }
    }
}

function optimumFiguresOf(
    result: OverviewResult,
): null | PayoutSizeOptimumFigures {
    return result.kind === OverviewRequestKind.PayoutSizeOptimum
        ? result.figures
        : null;
}

function optimumNoteOf(
    { format, t }: NextSlotText,
    figures: NextSlotFigures,
): null | string {
    const { documented, optimum } = figures;
    if (optimum === null) return null;
    return optimum.requestSize === documented.requestSize
        ? t('note.optimumSame', {
              amount: format.currency(optimum.requestSize),
          })
        : t('note.optimumDiffers', {
              documented: format.currency(documented.requestSize),
              documentedBust: format.simulatedShare(
                  figures.documentedFundedBust.value,
                  figures.trials,
              ),
              optimum: format.currency(optimum.requestSize),
              optimumBust: format.simulatedShare(
                  optimum.fundedBustProbability.value,
                  figures.trials,
              ),
              sizes: String(optimum.evaluatedSizes),
          });
}

function rankedViewRowOf(
    text: NextSlotText,
    engineText: EngineText,
    row: NextSlotRankedRow,
    allocation: NextSlotAllocation,
    liveTransferNotes: readonly string[],
): NextSlotRankedViewRow {
    const { format, t } = text;
    const { figures } = row;
    const documented = monthlyFigureText(text, figures.documented);
    const optimum = monthlyFigureText(text, figures.optimum);
    const optimumCount = allocation.ranked.filter(
        (candidate) => candidate.optimumRank !== null,
    ).length;
    return {
        allocatable: String(row.allocatableSlots),
        batchLoss:
            figures.batchLossProbability === null
                ? format.notApplicable
                : format.simulatedShare(
                      figures.batchLossProbability,
                      LOSS_RISK_DRAWS,
                  ),
        capacityNote:
            row.limitedBy === NextSlotExclusionReason.Capacity
                ? t('note.capacityLimited')
                : null,
        creditFree: documented.creditFree,
        cycleNet: estimateCurrency(format, figures.cycleNet),
        documentedNet: documented.creditInclusive,
        documentedRank: t('rankOf', {
            rank: String(row.documentedRank),
            total: String(allocation.ranked.length),
        }),
        firm: row.firmName,
        freeSlots: String(row.freeSlots),
        key: row.planSerial,
        labels: [
            t('label.freshStart'),
            t('label.trials', { trials: format.count(figures.trials) }),
            cushionLabelOf(text, figures.documented),
            t('label.fullRequestOnly', {
                amount: format.currency(figures.documented.requestSize),
            }),
            lifetimeCapLabel(text, figures),
            rebuyLagLabelOf(text, figures),
        ],
        liveTransferNotes,
        minimumNote:
            figures.firmMinimumAboveRequest === null
                ? null
                : t('note.firmMinimum', {
                      minimum: format.currency(
                          figures.firmMinimumAboveRequest.minimumRequestAmount,
                      ),
                      requested: format.currency(
                          figures.firmMinimumAboveRequest.requestedAmount,
                      ),
                  }),
        nonPositiveNote: nonPositiveNoteOf(text, row),
        noPayout:
            figures.noPayoutProbability === null
                ? format.notApplicable
                : format.simulatedShare(
                      figures.noPayoutProbability,
                      figures.trials,
                  ),
        notes: [
            ...(figures.isBelowHardRule2
                ? [
                      t('note.belowMinimumCushion', {
                          amount: format.currency(
                              allocation.hardRule2MinCushion,
                          ),
                          rule: engineText.t(
                              `advisor.rulebook.ruleSource.${RuleSource.HardRule2}`,
                          ),
                      }),
                  ]
                : []),
            ...(row.inFlightEvaluations > 0
                ? [
                      t('note.evaluationsInFlight', {
                          count: row.inFlightEvaluations,
                          evaluations: String(row.inFlightEvaluations),
                      }),
                  ]
                : []),
            ...(figures.creditSensitive ? [t('note.creditSensitive')] : []),
        ],
        optimumBust:
            figures.optimum === null
                ? format.notApplicable
                : format.simulatedShare(
                      figures.optimum.fundedBustProbability.value,
                      figures.trials,
                  ),
        optimumCreditFree: optimum.creditFree,
        optimumNet: optimum.creditInclusive,
        optimumNote: optimumNoteOf(text, figures),
        optimumRank:
            row.optimumRank === null
                ? format.notApplicable
                : t('rankOf', {
                      rank: String(row.optimumRank),
                      total: String(optimumCount),
                  }),
        optimumRequest: optimum.requestSize,
        perScreenHour:
            figures.netPerScreenHour === null
                ? format.notApplicable
                : format.currency(figures.netPerScreenHour),
        plan: row.planLabel,
        policySensitiveNote: row.payoutPolicySensitive
            ? engineText.t('advisor.payoutPolicySensitivity.sensitive')
            : null,
        rank: String(row.rank),
        ranking: row,
        request: documented.requestSize,
        scaleNote:
            row.scaleMark === null
                ? null
                : row.scaleMark.mark === NextSlotScaleMark.ThresholdsNotSet
                  ? t('note.scaleThresholdsNotSet')
                  : t('note.scaleGateNotMet', {
                        conditions: String(
                            row.scaleMark.unmetConditions.length,
                        ),
                    }),
        sizing: t(`sizing.${figures.sizingBasis}`),
    };
}

function rankingBasisNoteOf(
    { t }: NextSlotText,
    objective: SizingObjective,
    sortKey: NextSlotSortKey,
): string {
    switch (sortKey) {
        case NextSlotSortKey.Hour: {
            return t('rankingBasis.screenHour');
        }
        case NextSlotSortKey.Objective: {
            return t(`rankingBasis.${objective}`);
        }
    }
}

function rebuyLagLabelOf(
    { format, t }: NextSlotText,
    figures: NextSlotFigures,
): string {
    return figures.rebuyLagBasis === RebuyLagBasis.Measured
        ? t('label.rebuyLagMeasured', {
              days: format.exact(figures.rebuyLagDays),
          })
        : t('label.rebuyLagAssumed');
}

function rebuyLagNoteOf(
    { format, t }: NextSlotText,
    enginePolicy: NextSlotCandidate['enginePolicy'],
): string {
    return enginePolicy.rebuyLagBasis === RebuyLagBasis.Measured
        ? t('assumptions.rebuyLag', {
              days: format.exact(enginePolicy.rebuyLagDays),
          })
        : t('assumptions.rebuyLagAssumed');
}

function requestsBySerial(
    requests: readonly OverviewRequest[],
): ReadonlyMap<string, ReadonlyMap<OverviewRequestKind, OverviewRequest>> {
    const bySerial = new Map<
        string,
        Map<OverviewRequestKind, OverviewRequest>
    >();
    for (const request of requests) {
        if (!REQUEST_KINDS.has(request.kind)) continue;
        const kinds =
            bySerial.get(request.planSerial) ??
            new Map<OverviewRequestKind, OverviewRequest>();
        kinds.set(request.kind, request);
        bySerial.set(request.planSerial, kinds);
    }
    return bySerial;
}

function sharedRebuyLagOf(ledger: PortfolioLedger): MeasuredRebuyLag | null {
    let samples = 0;
    let weightedDays = 0;
    for (const row of replacementStats(ledger).perPlan) {
        if (row.lagSessions == null || row.lagSamples === 0) continue;
        samples += row.lagSamples;
        weightedDays += row.lagSessions.value * row.lagSamples;
    }
    return samples === 0 ? null : { days: weightedDays / samples, samples };
}

function slotOf<Figures>(
    { t }: NextSlotText,
    engine: OverviewEngine,
    request: OverviewRequest | undefined,
    figuresOf: (result: OverviewResult) => Figures | null,
    missing: NextSlotEngineSlot<Figures>,
): NextSlotEngineSlot<Figures> {
    if (request === undefined) return missing;
    const outcome = engine.outcomes.get(overviewRequestKey(request));
    if (outcome === undefined) {
        const failure = groupFailureOf(engine, overviewRequestGroupOf(request));
        return failure === null
            ? { kind: NextSlotEngineKind.Pending }
            : { kind: NextSlotEngineKind.Failed, reason: failure };
    }
    if (outcome.kind === OverviewOutcomeKind.Failed) {
        return { kind: NextSlotEngineKind.Refused, reason: outcome.reason };
    }
    const figures = figuresOf(outcome.result);
    return figures === null
        ? {
              kind: NextSlotEngineKind.Failed,
              reason: t('wrongResult'),
          }
        : { figures, kind: NextSlotEngineKind.Ready };
}

function sortNoteOf(
    { t }: NextSlotText,
    sortKey: NextSlotSortKey,
    isHourKeyAvailable: boolean,
): string {
    switch (sortKey) {
        case NextSlotSortKey.Hour: {
            return t('sort.hour');
        }
        case NextSlotSortKey.Objective: {
            return isHourKeyAvailable
                ? t('sort.objective')
                : `${t('sort.objective')} ${t('sort.needsHours')}`;
        }
    }
}

function succeededFiguresOf<Figures>(
    engine: OverviewEngine,
    request: OverviewRequest | undefined,
    figuresOf: (result: OverviewResult) => Figures | null,
): Figures | null {
    if (request === undefined) return null;
    const outcome = engine.outcomes.get(overviewRequestKey(request));
    return outcome?.kind === OverviewOutcomeKind.Succeeded
        ? figuresOf(outcome.result)
        : null;
}
