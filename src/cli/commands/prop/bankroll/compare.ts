import { defineCommand } from 'citty';

import { ENGINE_TEXT } from '~/cli/commands/prop/engineText';
import { failureText } from '~/cli/commands/prop/engineText';
import {
    readReplayRun,
    readTradeStreams,
    replayArguments,
    replayHeaderLines,
    replayStreamArguments,
    takenText,
    withReplay,
} from '~/cli/commands/prop/replayFlags';
import {
    liveTransferHazardArgument,
    planArguments,
    planResolver,
    printEdgePlausibilityNotes,
    TablePrinter,
    tradingArguments,
    tradingEdgeNotes,
    TradingInputs,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { formatCurrency, NOT_APPLICABLE } from '~/lib/format';
import { fraction } from '~/lib/prop-calculator';
import {
    BankrollLeverLabel,
    compareCycles,
    impliedCycleMultiple,
} from '~/lib/prop-calculator/economics';
import {
    bankrollPolicyText,
    nothingBoughtText,
    projectionAssumptionsText,
    simulateBankrollTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

import {
    bankrollCompareArguments,
    readBankrollCompareInputs,
    toBankrollTimelineInputs,
} from './bankrollFlags';

export const compareArguments = {
    ...planArguments,
    ...tradingArguments,
    ...replayArguments,
    ...replayStreamArguments,
    ...liveTransferHazardArgument,
    ...bankrollCompareArguments,
};

const COMPARE_TRIALS = 500;

const command = defineCommand({
    args: compareArguments,
    meta: {
        description:
            'Compare bankroll cycles across eval risk what-ifs, or a closed-form multiple comparison',
        name: 'compare',
    },
    run(context) {
        try {
            const plan = planResolver.resolveOne(context.args);
            const run = readReplayRun(
                context.args,
                context.rawArgs,
                readTradeStreams(context.args, context.rawArgs),
            );
            const inputs = withReplay(TradingInputs.parse(context.args), run);
            const compare = readBankrollCompareInputs(context.args);

            ui.heading(`${plan.label}: bankroll compare`);

            if (compare.multiples !== null) {
                ui.muted(
                    '  deterministic illustration, not a forecast (constant multiple, no caps, no variance):',
                );
                ui.muted(
                    `  assumed: ${compare.multiples.map(({ cycleDays, multiple }) => `${multiple.toFixed(2)}x every ${cycleDays} days`).join(', ')} from ${formatCurrency(compare.start)} over ${compare.horizonDays} days`,
                );
                const table = new TablePrinter([
                    { align: 'left', label: 'multiple@days', width: 16 },
                    { align: 'right', label: 'final bankroll', width: 16 },
                ]);
                table.printHeader();
                const results = compareCycles(
                    compare.start,
                    compare.multiples,
                    compare.horizonDays,
                );
                for (const [index, cycle] of compare.multiples.entries()) {
                    const value = results[index]?.value;
                    table.printRow([
                        `${cycle.multiple}@${cycle.cycleDays}`,
                        value === null || value === undefined
                            ? 'n/a'
                            : formatCurrency(value),
                    ]);
                }
                return;
            }

            if (run === null) {
                printEdgePlausibilityNotes(
                    tradingEdgeNotes({
                        fundedRrRatio: inputs.fundedRrRatio,
                        fundedTradesPerDay: inputs.fundedTradesPerDay,
                        rrRatio: inputs.rrRatio,
                        tradesPerDay: inputs.tradesPerDay,
                        winrate: inputs.winrate,
                    }),
                );
            } else {
                for (const line of replayHeaderLines(run)) ui.muted(line);
            }

            const isWhatIf = compare.risks !== null;
            const risks = compare.risks ?? [inputs.riskPerTrade];
            const table = new TablePrinter([
                { align: 'right', label: 'risk', width: 10 },
                { align: 'right', label: 'cycle days', width: 12 },
                { align: 'right', label: 'multiple/cycle', width: 16 },
                { align: 'right', label: 'final bankroll (P50)', width: 22 },
                { align: 'right', label: 'P10 to P90 band', width: 34 },
                { align: 'left', label: 'note', width: 40 },
            ]);
            table.printHeader();
            const assumptionTexts = new Set<string>();
            const policyTexts = new Set<string>();
            for (const risk of risks) {
                const timelineInputs = toBankrollTimelineInputs(
                    inputs,
                    plan,
                    {
                        maxConcurrentAccounts: compare.capacity,
                        monthlyBudget: null,
                        payoutLagDays: 0,
                        reinvestFraction: fraction(1),
                        roundBudget: compare.roundBudget,
                        startingBankroll: compare.start,
                    },
                    compare.horizonDays,
                    COMPARE_TRIALS,
                );
                const out = simulateBankrollTimeline({
                    ...timelineInputs,
                    riskPerTrade: risk,
                });
                assumptionTexts.add(
                    projectionAssumptionsText(ENGINE_TEXT, out.assumptions),
                );
                policyTexts.add(
                    bankrollPolicyText(ENGINE_TEXT, out.buyingPolicy),
                );
                const nothingBought = nothingBoughtText(
                    ENGINE_TEXT,
                    out.buyingPolicy,
                );
                if (nothingBought !== null) {
                    table.printRow([
                        String(risk),
                        NOT_APPLICABLE,
                        NOT_APPLICABLE,
                        NOT_APPLICABLE,
                        NOT_APPLICABLE,
                        nothingBought,
                    ]);
                    continue;
                }
                const lastIndex = out.days.length - 1;
                const finalP50 = out.cashP50[lastIndex] ?? 0;
                const cycleMultiple =
                    out.measuredCycleDays === null
                        ? null
                        : impliedCycleMultiple(
                              compare.start,
                              finalP50,
                              out.measuredCycleDays,
                              compare.horizonDays,
                          );
                table.printRow([
                    String(risk),
                    out.measuredCycleDays === null
                        ? 'n/a'
                        : out.measuredCycleDays.toFixed(1),
                    cycleMultiple === null
                        ? 'n/a'
                        : `${cycleMultiple.toFixed(2)}x`,
                    formatCurrency(finalP50),
                    `${formatCurrency(out.cashP10[lastIndex] ?? 0)} to ${formatCurrency(out.cashP90[lastIndex] ?? 0)}`,
                    [
                        isWhatIf
                            ? BankrollLeverLabel.ConflictsWithHardRule3
                            : '',
                        timelineInputs.replayTally === undefined
                            ? ''
                            : takenText(timelineInputs.replayTally),
                    ]
                        .filter((note) => note !== '')
                        .join('; '),
                ]);
            }
            for (const text of assumptionTexts) ui.muted(`  ${text}`);
            for (const text of policyTexts) ui.muted(`  ${text}`);
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;
