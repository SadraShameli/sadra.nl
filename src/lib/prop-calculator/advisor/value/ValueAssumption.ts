import { z } from 'zod';

import { RetainedCushionBasis } from '~/lib/prop-calculator/advisor/PayoutRequestDecision';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

const PERCENT_DIGITS = 2;

export enum SessionReasonKind {
    Consistency = 'consistency',
    DayGate = 'day-gate',
    Extra = 'extra',
}

export enum ValueAssumptionKind {
    DocumentedRequest = 'documented-request',
    EqualSessions = 'equal-sessions',
    FirstPayoutTaken = 'first-payout-taken',
    Horizon = 'horizon',
    OneTradePerSession = 'one-trade-per-session',
    RebuyLag = 'rebuy-lag',
    RetainedCushion = 'retained-cushion',
    Settlement = 'settlement',
    SizingComparison = 'sizing-comparison',
    Strategy = 'strategy',
    TotalProfit = 'total-profit',
}

const sessionReasonSchema = z
    .discriminatedUnion('kind', [
        z.strictObject({
            kind: z.enum([
                SessionReasonKind.Consistency,
                SessionReasonKind.DayGate,
            ]),
            sessions: z.number(),
        }),
        z.strictObject({
            kind: z.literal(SessionReasonKind.Extra),
            profitMultiple: z.number(),
            sessions: z.number(),
        }),
    ])
    .readonly();

export const valueAssumptionSchema = z
    .discriminatedUnion('kind', [
        z.strictObject({
            isFromRulebook: z.boolean(),
            kind: z.literal(ValueAssumptionKind.DocumentedRequest),
            raisedFrom: z.number().nullable(),
            request: z.number(),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.EqualSessions),
            reasons: z.array(sessionReasonSchema).readonly(),
            sessions: z.number(),
        }),
        z.strictObject({
            balance: z.number(),
            debited: z.number(),
            kind: z.literal(ValueAssumptionKind.FirstPayoutTaken),
            traderReceives: z.number(),
        }),
        z.strictObject({
            fundedDays: z.number(),
            kind: z.literal(ValueAssumptionKind.Horizon),
            maxEvalDays: z.number(),
            seed: z.number(),
            trials: z.number(),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.OneTradePerSession),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.RebuyLag),
            measuredDays: z.number().nullable(),
        }),
        z.strictObject({
            basis: z.enum(RetainedCushionBasis),
            cushion: z.number(),
            kind: z.literal(ValueAssumptionKind.RetainedCushion),
            raisedFrom: z.number().nullable(),
        }),
        z.strictObject({
            debited: z.number(),
            kind: z.literal(ValueAssumptionKind.Settlement),
            traderReceives: z.number(),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.SizingComparison),
            sessionProfit: z.number(),
            takeProfit: z.number(),
            tradesPerDay: z.number(),
            tradingDays: z.number(),
            winsPerSession: z.number(),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.Strategy),
            risk: z.number(),
            rr: z.number(),
            takeProfit: z.number(),
            tradesPerDay: z.number(),
            winrate: z.number(),
        }),
        z.strictObject({
            kind: z.literal(ValueAssumptionKind.TotalProfit),
            perSession: z.number(),
            total: z.number(),
        }),
    ])
    .readonly();

export type SessionReason = z.infer<typeof sessionReasonSchema>;

export type ValueAssumption = z.infer<typeof valueAssumptionSchema>;

export function valueAssumptionText(
    text: EngineText,
    assumption: ValueAssumption,
): string {
    const { format, t } = text;
    const money = (amount: number): string => format.currency(amount, 2);
    switch (assumption.kind) {
        case ValueAssumptionKind.DocumentedRequest: {
            const values = {
                request: money(assumption.request),
                source: assumption.isFromRulebook ? 'rulebook' : 'entry',
            };
            return assumption.raisedFrom === null
                ? t('advisor.valueAssumption.documentedRequest', values)
                : t('advisor.valueAssumption.documentedRequestRaised', {
                      ...values,
                      requested: money(assumption.raisedFrom),
                  });
        }
        case ValueAssumptionKind.EqualSessions: {
            return t('advisor.valueAssumption.equalSessions', {
                reasons: format.conjunctionList(
                    assumption.reasons.map((reason) =>
                        sessionReasonText(text, reason),
                    ),
                ),
                sessions: assumption.sessions,
            });
        }
        case ValueAssumptionKind.FirstPayoutTaken: {
            return t('advisor.valueAssumption.firstPayoutTaken', {
                balance: money(assumption.balance),
                debited: money(assumption.debited),
                received: money(assumption.traderReceives),
            });
        }
        case ValueAssumptionKind.Horizon: {
            return t('advisor.valueAssumption.horizon', {
                days: format.exact(assumption.fundedDays),
                evalDays: format.exact(assumption.maxEvalDays),
                seed: format.exact(assumption.seed),
                trials: format.exact(assumption.trials),
            });
        }
        case ValueAssumptionKind.OneTradePerSession: {
            return t('advisor.valueAssumption.oneTradePerSession');
        }
        case ValueAssumptionKind.RebuyLag: {
            return assumption.measuredDays === null
                ? t('advisor.valueAssumption.rebuyLagZero')
                : t('advisor.valueAssumption.rebuyLagMeasured', {
                      days: format.exact(assumption.measuredDays),
                  });
        }
        case ValueAssumptionKind.RetainedCushion: {
            const values = {
                basis: t(
                    `advisor.sizing.retainedCushionBasis.${assumption.basis}`,
                ),
                cushion: money(assumption.cushion),
            };
            return assumption.raisedFrom === null
                ? t('advisor.valueAssumption.retainedCushion', values)
                : t('advisor.valueAssumption.retainedCushionRaised', {
                      ...values,
                      requested: money(assumption.raisedFrom),
                  });
        }
        case ValueAssumptionKind.Settlement: {
            return t('advisor.valueAssumption.settlement', {
                debited: money(assumption.debited),
                received: money(assumption.traderReceives),
            });
        }
        case ValueAssumptionKind.SizingComparison: {
            const { tradesPerDay, tradingDays, winsPerSession } = assumption;
            return t('advisor.valueAssumption.sizingComparison', {
                days: tradingDays,
                isAboveCap: winsPerSession > tradesPerDay ? 'yes' : 'no',
                session: money(assumption.sessionProfit),
                takeProfit: money(assumption.takeProfit),
                tradesPerDay: format.exact(tradesPerDay),
                wins: winsPerSession,
            });
        }
        case ValueAssumptionKind.Strategy: {
            return t('advisor.valueAssumption.strategy', {
                risk: money(assumption.risk),
                rr: format.exact(assumption.rr),
                takeProfit: money(assumption.takeProfit),
                tradesPerDay: format.exact(assumption.tradesPerDay),
                winrate: format.exact(shownPercentOf(assumption.winrate)),
            });
        }
        case ValueAssumptionKind.TotalProfit: {
            return t('advisor.valueAssumption.totalProfit', {
                perSession: money(assumption.perSession),
                total: money(assumption.total),
            });
        }
    }
}

function sessionReasonText(
    { format, t }: EngineText,
    reason: SessionReason,
): string {
    switch (reason.kind) {
        case SessionReasonKind.Consistency: {
            return t('advisor.valueAssumption.sessionReason.consistency', {
                sessions: format.exact(reason.sessions),
            });
        }
        case SessionReasonKind.DayGate: {
            return t('advisor.valueAssumption.sessionReason.dayGate', {
                sessions: reason.sessions,
            });
        }
        case SessionReasonKind.Extra: {
            return t('advisor.valueAssumption.sessionReason.extra', {
                multiple: format.exact(reason.profitMultiple),
                sessions: reason.sessions,
            });
        }
    }
}

function shownPercentOf(share: number): number {
    return Number((share * 100).toFixed(PERCENT_DIGITS));
}
