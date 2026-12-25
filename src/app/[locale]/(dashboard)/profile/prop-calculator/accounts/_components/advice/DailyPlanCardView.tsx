'use client';

import { Lock } from 'lucide-react';
import { useMemo } from 'react';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { WarningNote } from '~/components/WarningNote';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import {
    type InstrumentSymbol,
    type Plan,
    type TierProfitContext,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    type RiskDisplayUnit,
    RungPlacement,
} from '~/lib/prop-calculator/advisor';

import {
    type CappedAmountView,
    type DailyPlanCardViewModel,
} from './adviceViewModel';
import { contractsSizingOf } from './contractsSizingModel';
import { InstrumentStopEntry } from './InstrumentStopEntry';
import { RungTable } from './RungTable';

export interface DailyCardEntry {
    readonly instrument: InstrumentSymbol;
    readonly isSettled: boolean;
    readonly onInstrumentChange: (instrument: InstrumentSymbol) => void;
    readonly onStopInputChange: (text: string) => void;
    readonly stopInput: string;
    readonly stopPoints: null | number;
}

export interface DailyCardSizing {
    readonly cushionLeft: null | number;
    readonly dailyLossRoom: null | number;
    readonly entry: DailyCardEntry;
    readonly phase: TradingPhase;
    readonly plan: Plan;
    readonly tierContext: null | TierProfitContext;
    readonly unit: RiskDisplayUnit;
}

export function DailyPlanCardView({
    card,
    sizing = null,
    stopText = null,
}: {
    readonly card: DailyPlanCardViewModel;
    readonly sizing?: DailyCardSizing | null;
    readonly stopText?: null | string;
}) {
    const { format, t } = useText('propAccountDetail');
    const isStopSettled = sizing === null || sizing.entry.isSettled;
    const unplacedTrades = card.rungPlacements.flatMap((placement, index) =>
        placement === RungPlacement.BelowOneContract ? index + 1 : [],
    );
    const unplaced = {
        count: unplacedTrades.length,
        trades: format.conjunctionList(unplacedTrades.map(String)),
    };
    return (
        <div className="flex flex-col gap-2">
            {card.rungs.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lock aria-hidden="true" className="size-4" />
                    {card.emptyText}
                </p>
            ) : (
                <RungTable
                    label={t('advicePanel.dailyPlan.rungs')}
                    rungs={card.rungs}
                />
            )}
            <CardLimits card={card} />
            <p className="text-sm">
                {card.stopCappedByText.length === 0
                    ? card.stopReasonText
                    : t('advicePanel.dailyPlan.stopReason', {
                          caps: card.stopCappedByText.join(', '),
                          reason: card.stopReasonText,
                      })}
            </p>
            {stopText !== null && (
                <p className="flex items-center gap-2 text-sm font-medium">
                    <Lock aria-hidden="true" className="size-4" />
                    {t('advicePanel.dailyPlan.stop', { reason: stopText })}
                </p>
            )}
            {card.valueNow !== null &&
                card.valueAfterWin !== null &&
                card.valueAfterLoss !== null && (
                    <p className="text-sm">
                        {t('advicePanel.dailyPlan.value', {
                            loss: format.wholeOrCentsCurrency(
                                card.valueAfterLoss,
                            ),
                            now: format.wholeOrCentsCurrency(card.valueNow),
                            win: format.wholeOrCentsCurrency(
                                card.valueAfterWin,
                            ),
                        })}
                        {sizing?.phase === TradingPhase.Funded &&
                            sizing.entry.stopPoints !== null &&
                            ` ${t('advicePanel.dailyPlan.valueAtStop')}`}
                    </p>
                )}
            {isStopSettled && unplacedTrades.length > 0 && (
                <WarningNote className="text-sm">
                    {card.oneContractRisk === null
                        ? t('advicePanel.dailyPlan.cannotPlace', unplaced)
                        : t('advicePanel.dailyPlan.cannotPlaceAtRisk', {
                              ...unplaced,
                              risk: format.currency(card.oneContractRisk, 2),
                          })}
                </WarningNote>
            )}
            {sizing?.phase === TradingPhase.Eval &&
                sizing.entry.stopPoints !== null &&
                card.rungPlacements.includes(RungPlacement.NotChecked) && (
                    <p className="text-sm text-muted-foreground">
                        {t('advicePanel.dailyPlan.placementNotChecked')}
                    </p>
                )}
            {sizing !== null && card.rungs[0] !== undefined && (
                <ContractsSizing risk={card.rungs[0].risk} sizing={sizing} />
            )}
        </div>
    );
}

function cappedValues(
    { format }: AccountDetailText,
    capped: CappedAmountView,
): { readonly amount: string; readonly reason: string } {
    return { amount: format.currency(capped.amount, 2), reason: capped.text };
}

function CardLimits({ card }: { readonly card: DailyPlanCardViewModel }) {
    const text = useText('propAccountDetail');
    const { t } = text;
    const { dailyProfitCeiling, profitCeiling } = card;
    const isRuleCeilingShown =
        profitCeiling !== null &&
        !isSameCeiling(dailyProfitCeiling, profitCeiling);
    return (
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            {card.windowRuleText !== null && <li>{card.windowRuleText}</li>}
            <li>
                {t(
                    'advicePanel.dailyPlan.dailyLossCap',
                    cappedValues(text, card.dailyLossCap),
                )}
            </li>
            {dailyProfitCeiling !== null && (
                <li>
                    {t(
                        'advicePanel.dailyPlan.dailyProfitCeiling',
                        cappedValues(text, dailyProfitCeiling),
                    )}
                </li>
            )}
            {isRuleCeilingShown && (
                <li>
                    {t(
                        'advicePanel.dailyPlan.ruleProfitCeiling',
                        cappedValues(text, profitCeiling),
                    )}
                </li>
            )}
            {card.consistencyNoteText !== null && (
                <li>{card.consistencyNoteText}</li>
            )}
        </ul>
    );
}

function ContractsSizing({
    risk,
    sizing,
}: {
    readonly risk: number;
    readonly sizing: DailyCardSizing;
}) {
    const { t } = useText('propAccountDetail');
    const toolText = useText('propToolPages');
    const toolsText = useText('propTools');
    const engineText = useText('propEngine');
    const {
        instrument,
        isSettled,
        onInstrumentChange,
        onStopInputChange,
        stopInput,
        stopPoints,
    } = sizing.entry;
    const { cushionLeft, dailyLossRoom } = sizing;
    const result = useMemo(
        () =>
            contractsSizingOf(toolText, toolsText, engineText, {
                cushionLeft,
                dailyLossRoom,
                instrument,
                phase: sizing.phase,
                plan: sizing.plan,
                risk,
                stopPoints,
                tierContext: sizing.tierContext,
                unit: sizing.unit,
            }),
        [
            cushionLeft,
            dailyLossRoom,
            engineText,
            instrument,
            risk,
            sizing.phase,
            sizing.plan,
            sizing.tierContext,
            sizing.unit,
            stopPoints,
            toolText,
            toolsText,
        ],
    );
    return (
        <div className="flex flex-col gap-2">
            <InstrumentStopEntry
                instrument={instrument}
                instrumentId="daily-card-instrument"
                onInstrumentChange={onInstrumentChange}
                onStopInputChange={onStopInputChange}
                stopId="daily-card-stop"
                stopInput={stopInput}
            >
                <Link
                    className="text-sm underline"
                    href={result.href}
                    prefetch={false}
                >
                    {t('advicePanel.dailyPlan.sizeInContracts')}
                </Link>
            </InstrumentStopEntry>
            {isSettled && result.inline !== null && (
                <div className="flex flex-col gap-1 text-sm">
                    <p>{result.inline.statusText}</p>
                    {result.inline.siblingText !== null && (
                        <p>{result.inline.siblingText}</p>
                    )}
                    {result.inline.siblingSeverityText !== null && (
                        <WarningNote>
                            {result.inline.siblingSeverityText}
                        </WarningNote>
                    )}
                </div>
            )}
        </div>
    );
}

function isSameCeiling(
    first: CappedAmountView | null,
    second: CappedAmountView,
): boolean {
    return (
        first?.amount === second.amount &&
        first.constraint === second.constraint
    );
}
