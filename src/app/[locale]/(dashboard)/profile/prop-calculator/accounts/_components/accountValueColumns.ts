import type {
    AccountFromStateFigures,
    DocumentedRunFigures,
    PlanValuesFigures,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/overviewWorkerMessages';
import type { AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { accountActionFor } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/accountActionModel';
import {
    type EngineSlot,
    EngineSlotKind,
    failureReasonOf,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/engineSlot';
import { estimateCurrency } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/uncertainText';
import { riskAmountText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/riskAmountText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import type { LocaleFormat } from '~/lib/i18n/LocaleFormat';
import {
    type AdviceUnavailableReason,
    sampleAdequacy,
    SampleKind,
    SampleLevel,
} from '~/lib/prop-accounts';
import { dollars, fraction, TradingPhase } from '~/lib/prop-calculator';
import {
    AccountAction,
    type Advice,
    AdviceStalenessKind,
    AdviceStalenessReason,
    type DocumentedSizing,
    nextPayoutEvidenceText,
    type NextPayoutProjection,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    PayoutRequestDecisionKind,
    type SampleThresholds,
    SizingStage,
} from '~/lib/prop-calculator/advisor';
import {
    bustCost,
    economicsReasonText,
    expectedNetPerAttemptOf,
} from '~/lib/prop-calculator/economics';
import type { EngineText } from '~/lib/prop-calculator/EngineText';

export enum AccountValueInputKind {
    LedgerOnly = 'ledger-only',
    Modeled = 'modeled',
    NotValued = 'not-valued',
}

export enum AtRiskKind {
    AtLeast = 'at-least',
    Exact = 'exact',
    Unavailable = 'unavailable',
}

export enum EvPerAttemptKind {
    Pending = 'pending',
    Ready = 'ready',
    Unavailable = 'unavailable',
}

export enum ExpectedPayoutsKind {
    NotValued = 'not-valued',
    Pending = 'pending',
    Ready = 'ready',
}

export enum FigureBasis {
    Modeled = 'modeled',
    Realized = 'realized',
}

export enum NextActionSourceKind {
    Advice = 'advice',
    EnterSnapshot = 'enter-snapshot',
    LedgerOnly = 'ledger-only',
    NotModeled = 'not-modeled',
}

export enum NextPayoutKind {
    InDays = 'in-days',
    NoPayout = 'no-payout',
    NotFunded = 'not-funded',
    NotValued = 'not-valued',
    Now = 'now',
    Pending = 'pending',
}

export interface AccountValueColumns {
    readonly action: NextActionView;
    readonly atRisk: AtRiskView | null;
    readonly evPerAttempt: EvPerAttemptView | null;
    readonly expectedPayouts: ExpectedPayoutsView;
    readonly nextPayout: NextPayoutView;
}

export type AccountValueInput =
    | AccountValueLedgerOnlyInput
    | AccountValueModeledInput
    | AccountValueNotValuedInput;

export interface AccountValueLedgerOnlyInput {
    readonly kind: AccountValueInputKind.LedgerOnly;
    readonly reason: AdviceUnavailableReason;
}

export interface AccountValueModeledInput {
    readonly action: NextActionView;
    readonly documented: EngineSlot<DocumentedRunFigures>;
    readonly fromState: EngineSlot<AccountFromStateFigures>;
    readonly haveRulesChanged: boolean;
    readonly kind: AccountValueInputKind.Modeled;
    readonly planValues: EngineSlot<PlanValuesFigures>;
    readonly realized: null | RealizedAttemptFigures;
    readonly retryFee: number;
    readonly stage: SizingStage.Eval | SizingStage.Funded;
}

export interface AccountValueNotValuedInput {
    readonly action: NextActionView;
    readonly kind: AccountValueInputKind.NotValued;
    readonly reason: string;
}

export interface AccountValueOptions {
    readonly highlightWithinDays: number;
    readonly sampleThresholds: SampleThresholds;
}

export interface AtRiskView {
    readonly amount: null | string;
    readonly kind: AtRiskKind;
    readonly note: null | string;
    readonly text: string;
}

export type ExpectedPayoutsView =
    | {
          readonly amount: string;
          readonly creditFree: number;
          readonly kind: ExpectedPayoutsKind.Ready;
          readonly margin: null | string;
          readonly text: string;
      }
    | { readonly kind: ExpectedPayoutsKind.NotValued; readonly reason: string }
    | { readonly kind: ExpectedPayoutsKind.Pending };

export interface NextActionView {
    readonly action: AccountAction;
    readonly reason: null | string;
    readonly text: string;
}

export interface NextPayoutView {
    readonly days: null | number;
    readonly detail: null | string;
    readonly headline: null | string;
    readonly isSoon: boolean;
    readonly kind: NextPayoutKind;
    readonly note: null | string;
    readonly payingShare: null | number;
    readonly text: string;
}

export interface RealizedAttemptFigures {
    readonly fundedValue: null | RealizedFigure;
    readonly passRate: null | RealizedFigure;
}

type EvPerAttemptView =
    | {
          readonly fundedValueBasis: FigureBasis;
          readonly kind: EvPerAttemptKind.Ready;
          readonly note: string;
          readonly passBasis: FigureBasis;
          readonly text: string;
      }
    | { readonly kind: EvPerAttemptKind.Pending }
    | { readonly kind: EvPerAttemptKind.Unavailable; readonly reason: string };

type NextActionSource =
    | { readonly advice: Advice; readonly kind: NextActionSourceKind.Advice }
    | {
          readonly kind: NextActionSourceKind.LedgerOnly;
          readonly reason: AdviceUnavailableReason;
      }
    | {
          readonly kind:
              | NextActionSourceKind.EnterSnapshot
              | NextActionSourceKind.NotModeled;
          readonly reason: string;
      };

interface RealizedFigure {
    readonly n: number;
    readonly value: number;
}

const DAYS_WITHOUT_DECIMALS = 10;

export const MIN_PAYING_SHARE_FOR_NEXT_PAYOUT_HIGHLIGHT = 0.5;

export function accountValueColumnsOf(
    text: AccountDetailText,
    engineText: EngineText,
    input: AccountValueInput,
    options: AccountValueOptions,
): AccountValueColumns {
    switch (input.kind) {
        case AccountValueInputKind.LedgerOnly: {
            return notValuedColumns(
                nextActionOf(text, engineText, {
                    kind: NextActionSourceKind.LedgerOnly,
                    reason: input.reason,
                }),
                text.t(`values.unavailable.${input.reason}`),
            );
        }
        case AccountValueInputKind.Modeled: {
            return {
                action: input.action,
                atRisk: atRiskOf(text, engineText, input),
                evPerAttempt: evPerAttemptOf(text, engineText, input, options),
                expectedPayouts: expectedPayoutsOf(
                    text.format,
                    input.fromState,
                ),
                nextPayout: input.haveRulesChanged
                    ? nextPayoutView(
                          NextPayoutKind.NotValued,
                          text.t('values.nextAction.planRulesChanged'),
                      )
                    : nextPayoutOf(text, engineText, input.fromState, options),
            };
        }
        case AccountValueInputKind.NotValued: {
            return notValuedColumns(input.action, input.reason);
        }
    }
}

export function expectedValueOf(
    columns: AccountValueColumns | undefined,
): null | number {
    return columns?.expectedPayouts.kind === ExpectedPayoutsKind.Ready
        ? columns.expectedPayouts.creditFree
        : null;
}

export function isOutdatedByPlanRules(staleness: Advice['staleness']): boolean {
    return (
        staleness.kind === AdviceStalenessKind.Stale &&
        staleness.reasons.every(
            (reason) => reason === AdviceStalenessReason.PlanRulesChanged,
        )
    );
}

export function nextActionOf(
    text: AccountDetailText,
    engineText: EngineText,
    source: NextActionSource,
): NextActionView {
    switch (source.kind) {
        case NextActionSourceKind.Advice: {
            return adviceActionOf(text, engineText, source.advice);
        }
        case NextActionSourceKind.EnterSnapshot: {
            return actionView(text, AccountAction.EnterSnapshot, source.reason);
        }
        case NextActionSourceKind.LedgerOnly: {
            return actionView(
                text,
                AccountAction.NotModeled,
                text.t(`values.unavailable.${source.reason}`),
            );
        }
        case NextActionSourceKind.NotModeled: {
            return actionView(text, AccountAction.NotModeled, source.reason);
        }
    }
}

function actionView(
    { t }: AccountDetailText,
    action: AccountAction,
    reason: null | string,
): NextActionView {
    return { action, reason, text: t(`shared.accountAction.${action}`) };
}

function adequateFigureOf(
    figure: null | RealizedFigure,
    kind: SampleKind,
    thresholds: SampleThresholds,
): null | RealizedFigure {
    return figure !== null &&
        sampleAdequacy(kind, figure.n, thresholds) === SampleLevel.Adequate
        ? figure
        : null;
}

function adviceActionOf(
    text: AccountDetailText,
    engineText: EngineText,
    advice: Advice,
): NextActionView {
    const { action } = accountActionFor(advice);
    switch (action) {
        case AccountAction.EnterSnapshot: {
            return actionView(
                text,
                isOutdatedByPlanRules(advice.staleness)
                    ? AccountAction.NotModeled
                    : action,
                staleReasonOf(text, advice),
            );
        }
        case AccountAction.NotModeled: {
            return actionView(
                text,
                action,
                text.t('values.nextAction.noSizing'),
            );
        }
        case AccountAction.RequestPayout: {
            return actionView(
                text,
                action,
                joinedSentences([
                    payoutRequestTextOf(text, advice),
                    unchangedSizingOf(text, advice.documented),
                ]),
            );
        }
        case AccountAction.Retire: {
            return actionView(
                text,
                action,
                sizingReasonOf(text, engineText, advice.documented),
            );
        }
        case AccountAction.StopForToday: {
            return actionView(
                text,
                action,
                text.t('values.nextAction.stopForToday'),
            );
        }
        case AccountAction.Suspended: {
            return actionView(
                text,
                action,
                text.t('values.suspendedNotValued'),
            );
        }
        case AccountAction.Trade: {
            const rungs = advice.documented?.rungs ?? [];
            const [rung] = rungs;
            const view = actionView(
                text,
                action,
                sizingReasonOf(text, engineText, advice.documented),
            );
            return rung === undefined
                ? view
                : {
                      ...view,
                      text: text.t(
                          rungs.some(({ risk }) => risk !== rung.risk)
                              ? 'values.nextAction.tradeFirst'
                              : 'values.nextAction.trade',
                          { risk: riskAmountText(text.format, rung.risk) },
                      ),
                  };
        }
    }
}

function atRiskOf(
    text: AccountDetailText,
    engineText: EngineText,
    input: AccountValueModeledInput,
): AtRiskView | null {
    if (input.stage !== SizingStage.Eval) return null;
    const { format, t } = text;
    const { fromState, planValues } = input;
    const failure = failureReasonOf(fromState, planValues);
    if (failure !== null) return atRiskUnavailable(text, failure);
    if (
        fromState.kind !== EngineSlotKind.Ready ||
        planValues.kind !== EngineSlotKind.Ready
    ) {
        return {
            amount: null,
            kind: AtRiskKind.AtLeast,
            note: null,
            text: t('values.atRisk.atLeast', {
                amount: format.currency(input.retryFee),
            }),
        };
    }
    const bust = bustCost({
        phase: TradingPhase.Eval,
        retryFee: dollars(planValues.figures.retryFee),
        valueFreshEval: dollars(
            planValues.figures.valueFreshEval.creditFree.value,
        ),
        valueNow: dollars(fromState.figures.valueNow.creditFree.value),
    });
    if (bust.value === null) {
        return atRiskUnavailable(
            text,
            economicsReasonText(engineText, bust.reason),
        );
    }
    const disclosure = bust.disclosures
        .map((entry) =>
            sentenceOf(engineText.t(`economics.disclosure.${entry}`)),
        )
        .join(' ');
    return bust.value < 0
        ? {
              amount: format.currency(0),
              kind: AtRiskKind.Exact,
              note: t('values.atRisk.freshWorthMore', {
                  amount: format.currency(bust.value),
                  disclosure,
                  zero: format.currency(0),
              }),
              text: t('values.atRisk.exact', { amount: format.currency(0) }),
          }
        : {
              amount: format.currency(bust.value),
              kind: AtRiskKind.Exact,
              note: disclosure,
              text: t('values.atRisk.exact', {
                  amount: format.currency(bust.value),
              }),
          };
}

function atRiskUnavailable(
    { t }: AccountDetailText,
    reason: string,
): AtRiskView {
    return {
        amount: null,
        kind: AtRiskKind.Unavailable,
        note: null,
        text: t('values.atRisk.unavailable', { reason }),
    };
}

function evPerAttemptOf(
    text: AccountDetailText,
    engineText: EngineText,
    input: AccountValueModeledInput,
    options: AccountValueOptions,
): EvPerAttemptView | null {
    if (input.stage !== SizingStage.Eval) return null;
    const slot = input.documented;
    switch (slot.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return {
                kind: EvPerAttemptKind.Unavailable,
                reason: slot.reason,
            };
        }
        case EngineSlotKind.Pending: {
            return { kind: EvPerAttemptKind.Pending };
        }
        case EngineSlotKind.Ready: {
            return readyEvPerAttemptOf(
                text,
                engineText,
                slot.figures,
                input.realized,
                options,
            );
        }
    }
}

function expectedPayoutsOf(
    format: LocaleFormat,
    slot: EngineSlot<AccountFromStateFigures>,
): ExpectedPayoutsView {
    switch (slot.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return {
                kind: ExpectedPayoutsKind.NotValued,
                reason: slot.reason,
            };
        }
        case EngineSlotKind.Pending: {
            return { kind: ExpectedPayoutsKind.Pending };
        }
        case EngineSlotKind.Ready: {
            const { creditFree } = slot.figures.valueNow;
            return {
                amount: format.currency(creditFree.value),
                creditFree: creditFree.value,
                kind: ExpectedPayoutsKind.Ready,
                margin:
                    creditFree.standardError === null
                        ? null
                        : format.currency(creditFree.standardError),
                text: estimateCurrency(format, creditFree),
            };
        }
    }
}

function joinedSentences(sentences: readonly (null | string)[]): null | string {
    const present = sentences.filter((sentence) => sentence !== null);
    return present.length === 0 ? null : present.join(' ');
}

function moneyText(format: LocaleFormat, amount: number): string {
    return format.currency(amount, Number.isSafeInteger(amount) ? 0 : 2);
}

function nextPayoutDisclosureOf(
    text: AccountDetailText,
    engineText: EngineText,
    projection: NextPayoutProjection,
    options: AccountValueOptions,
): null | string {
    const { format, t } = text;
    const breach = projection.firstPayoutCausedBreachProbability;
    const { standardError } = projection.expectedCalendarDaysToFirstPayout;
    return joinedSentences([
        nextPayoutLostOf(text, projection),
        breach === null
            ? null
            : t('values.nextPayout.breach', {
                  share: format.simulatedShare(breach, projection.payingTrials),
              }),
        t('values.nextPayout.evidence', {
            evidence: nextPayoutEvidenceText(engineText, projection),
        }),
        projection.payingTrials < projection.trials
            ? t('values.nextPayout.averaged')
            : null,
        standardError === null
            ? null
            : t('values.nextPayout.margin', {
                  margin: format.number(standardError, 1),
              }),
        t('values.nextPayout.soonRule', {
            days: String(options.highlightWithinDays),
            share: format.percent(MIN_PAYING_SHARE_FOR_NEXT_PAYOUT_HIGHLIGHT),
        }),
    ]);
}

function nextPayoutLostOf(
    { format, t }: AccountDetailText,
    projection: NextPayoutProjection,
): null | string {
    const lost = projection.accountLostBeforeFirstPayoutProbability;
    return lost === null
        ? null
        : t('values.nextPayout.lost', {
              share: format.simulatedShare(lost, projection.trials),
          });
}

function nextPayoutOf(
    text: AccountDetailText,
    engineText: EngineText,
    slot: EngineSlot<AccountFromStateFigures>,
    options: AccountValueOptions,
): NextPayoutView {
    switch (slot.kind) {
        case EngineSlotKind.Failed:
        case EngineSlotKind.Refused: {
            return nextPayoutView(NextPayoutKind.NotValued, slot.reason);
        }
        case EngineSlotKind.Pending: {
            return nextPayoutView(NextPayoutKind.Pending, '');
        }
        case EngineSlotKind.Ready: {
            return readyNextPayoutOf(text, engineText, slot.figures, options);
        }
    }
}

function nextPayoutView(
    kind: NextPayoutKind,
    text: string,
    extras: Partial<Omit<NextPayoutView, 'kind' | 'text'>> = {},
): NextPayoutView {
    return {
        days: null,
        detail: text,
        headline: null,
        isSoon: false,
        note: null,
        payingShare: null,
        ...extras,
        kind,
        text,
    };
}

function notValuedColumns(
    action: NextActionView,
    reason: string,
): AccountValueColumns {
    return {
        action,
        atRisk: null,
        evPerAttempt: null,
        expectedPayouts: { kind: ExpectedPayoutsKind.NotValued, reason },
        nextPayout: nextPayoutView(NextPayoutKind.NotValued, reason),
    };
}

function payoutRequestTextOf(
    { format, t }: AccountDetailText,
    advice: Advice,
): null | string {
    const decision = advice.payoutAdvice?.documented;
    if (decision?.kind !== PayoutRequestDecisionKind.Request) return null;
    const net = advice.payoutAdvice?.netAfterSplit ?? null;
    const values = {
        amount: moneyText(format, decision.requestAmount),
        cushion: moneyText(format, decision.retainedCushion),
    };
    return net === null
        ? t('values.nextAction.request', values)
        : t('values.nextAction.requestWithNet', {
              ...values,
              net: moneyText(format, net),
          });
}

function readyEvPerAttemptOf(
    text: AccountDetailText,
    engineText: EngineText,
    figures: DocumentedRunFigures,
    realized: null | RealizedAttemptFigures,
    options: AccountValueOptions,
): EvPerAttemptView {
    const { format, t } = text;
    const passRealized = adequateFigureOf(
        realized?.passRate ?? null,
        SampleKind.EvalAttempts,
        options.sampleThresholds,
    );
    const fundedRealized = adequateFigureOf(
        realized?.fundedValue ?? null,
        SampleKind.FundedAccounts,
        options.sampleThresholds,
    );
    const passBasis =
        passRealized === null ? FigureBasis.Modeled : FigureBasis.Realized;
    const fundedValueBasis =
        fundedRealized === null ? FigureBasis.Modeled : FigureBasis.Realized;
    const note = [
        t('values.evPerAttempt.note'),
        passRealized === null
            ? t('values.evPerAttempt.basisPassModeled')
            : t('values.evPerAttempt.basisPassRealized', {
                  n: String(passRealized.n),
              }),
        fundedRealized === null
            ? t('values.evPerAttempt.basisEngine')
            : t('values.evPerAttempt.basisFundedRealized', {
                  n: String(fundedRealized.n),
              }),
    ].join(' ');
    if (passRealized === null && fundedRealized === null) {
        return {
            fundedValueBasis,
            kind: EvPerAttemptKind.Ready,
            note,
            passBasis,
            text: t('values.evPerAttempt.value', {
                amount: estimateCurrency(format, figures.expectedNetPerAttempt),
            }),
        };
    }
    const net = expectedNetPerAttemptOf({
        attemptCost: dollars(figures.costPerAttempt.value),
        fundedValue: dollars(
            fundedRealized?.value ??
                figures.expectedPayoutPerFundedAccount.value,
        ),
        passProbability: fraction(
            passRealized?.value ?? figures.attemptPassProbability.value,
        ),
    });
    return net.value === null
        ? {
              kind: EvPerAttemptKind.Unavailable,
              reason: economicsReasonText(engineText, net.reason),
          }
        : {
              fundedValueBasis,
              kind: EvPerAttemptKind.Ready,
              note,
              passBasis,
              text: t('values.evPerAttempt.value', {
                  amount: format.currency(net.value),
              }),
          };
}

function readyNextPayoutOf(
    text: AccountDetailText,
    engineText: EngineText,
    figures: AccountFromStateFigures,
    options: AccountValueOptions,
): NextPayoutView {
    const { format, t } = text;
    if (figures.stage === SizingStage.Eval) {
        return nextPayoutView(
            NextPayoutKind.NotFunded,
            t('values.nextPayout.notFunded'),
        );
    }
    const { nextPayout } = figures;
    if (nextPayout === null) {
        return nextPayoutView(
            NextPayoutKind.NotValued,
            t('values.nextPayout.none'),
        );
    }
    const payingShare = nextPayout.payingTrials / nextPayout.trials;
    const timing = nextPayoutTimingOf(nextPayout);
    switch (timing.kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            const headline = engineText.t('advisor.nextPayout.eligibleNow');
            const note = t('values.nextPayout.eligibleNow', {
                caveat: engineText.t('advisor.nextPayout.eligibleNowCaveat'),
            });
            return nextPayoutView(NextPayoutKind.Now, headline, {
                days: 0,
                detail: note,
                headline,
                isSoon: false,
                note,
                payingShare,
            });
        }
        case NextPayoutTimingKind.InDays: {
            const days = timing.calendarDays;
            const daysText = t('values.nextPayout.days', {
                days: format.number(
                    days.value,
                    days.value < DAYS_WITHOUT_DECIMALS ? 1 : 0,
                ),
            });
            const share = format.simulatedShare(payingShare, nextPayout.trials);
            const isCertain = payingShare >= 1;
            const lost = nextPayoutLostOf(text, nextPayout);
            return nextPayoutView(
                NextPayoutKind.InDays,
                isCertain
                    ? daysText
                    : t('values.nextPayout.chance', { days: daysText, share }),
                {
                    days: days.value,
                    detail: joinedSentences([
                        isCertain
                            ? null
                            : t('values.nextPayout.share', { share }),
                        lost,
                    ]),
                    headline: isCertain
                        ? daysText
                        : t('values.nextPayout.about', { days: daysText }),
                    isSoon:
                        days.value <= options.highlightWithinDays &&
                        payingShare >=
                            MIN_PAYING_SHARE_FOR_NEXT_PAYOUT_HIGHLIGHT,
                    note: nextPayoutDisclosureOf(
                        text,
                        engineText,
                        nextPayout,
                        options,
                    ),
                    payingShare,
                },
            );
        }
        case NextPayoutTimingKind.NeedsNewSnapshot: {
            return nextPayoutView(
                NextPayoutKind.NoPayout,
                engineText.t('advisor.nextPayout.payoutAfterSnapshot'),
                { payingShare: null },
            );
        }
        case NextPayoutTimingKind.NoTrialPaid: {
            return nextPayoutView(
                NextPayoutKind.NoPayout,
                engineText.t('advisor.nextPayout.noTrialPaid'),
                { payingShare },
            );
        }
    }
}

function sizingReasonOf(
    { t }: AccountDetailText,
    engineText: EngineText,
    documented: DocumentedSizing | null,
): null | string {
    const rung = documented?.rungs[0];
    if (documented === null || rung === undefined) return null;
    return rung.cappedBy.length > 0
        ? joinedSentences(
              rung.cappedBy.map((constraint) =>
                  engineText.t(`advisor.sizing.constraint.${constraint}`),
              ),
          )
        : t('values.nextAction.basis', {
              basis: engineText.t(
                  `advisor.sizing.provenance.${documented.provenance}`,
              ),
          });
}

function staleReasonOf(
    { format, t }: AccountDetailText,
    { stage, staleness }: Pick<Advice, 'stage' | 'staleness'>,
): null | string {
    if (staleness.kind !== AdviceStalenessKind.Stale) return null;
    const reasons = new Set(
        staleness.reasons.map((reason) =>
            reason === AdviceStalenessReason.PlanRulesChanged
                ? t('values.nextAction.planRulesChanged')
                : stage === SizingStage.Funded
                  ? t('values.nextAction.staleSnapshot', {
                        date: format.date(staleness.snapshotAsOf),
                    })
                  : t('values.nextAction.staleSession', {
                        date: format.date(staleness.snapshotAsOf),
                        stage,
                    }),
        ),
    );
    return [...reasons].join(' ');
}

function unchangedSizingOf(
    { format, t }: AccountDetailText,
    documented: DocumentedSizing | null,
): null | string {
    const rung = documented?.rungs[0];
    return rung === undefined
        ? null
        : t('values.nextAction.sizingUnchanged', {
              risk: riskAmountText(format, rung.risk),
          });
}
