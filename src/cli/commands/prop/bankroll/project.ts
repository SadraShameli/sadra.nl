import { defineCommand } from 'citty';

import { ENGINE_TEXT } from '~/cli/commands/prop/engineText';
import { failureText } from '~/cli/commands/prop/engineText';
import {
    readReplayRun,
    readTradeStreams,
    replayArguments,
    replayHeaderLines,
    replayStreamArguments,
    replayTallyLines,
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
import {
    formatCurrency,
    formatExactPercent,
    formatSimulatedShare,
} from '~/lib/format';
import {
    bankrollCompoundingIllustration,
    projectionMonthEnds,
} from '~/lib/prop-calculator/economics';
import {
    bankrollPolicyText,
    type BankrollTimelineResult,
    nothingBoughtText,
    projectionAssumptionsText,
    purchaseOutlookText,
    simulateBankrollTimeline,
} from '~/lib/prop-calculator/portfolioTimeline';

import {
    bankrollProjectArguments,
    type BankrollProjectInputs,
    readBankrollProjectInputs,
    toBankrollTimelineInputs,
} from './bankrollFlags';

export const projectArguments = {
    ...planArguments,
    ...tradingArguments,
    ...replayArguments,
    ...replayStreamArguments,
    ...liveTransferHazardArgument,
    ...bankrollProjectArguments,
};

const command = defineCommand({
    args: projectArguments,
    meta: {
        description:
            'Project a budget-driven, reinvesting bankroll over a horizon, with bands and path ruin',
        name: 'project',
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
            const project = readBankrollProjectInputs(context.args);

            const timelineInputs = toBankrollTimelineInputs(
                inputs,
                plan,
                {
                    maxConcurrentAccounts: project.capacity,
                    monthlyBudget: project.monthlyBudget,
                    payoutLagDays: project.payoutLagDays,
                    reinvestFraction: project.reinvest,
                    roundBudget: project.roundBudget,
                    startingBankroll: project.start,
                },
                project.horizonDays,
                project.trials,
            );

            const out = simulateBankrollTimeline(timelineInputs);

            ui.heading(`${plan.label}: bankroll projection`);
            ui.muted(
                `  start ${formatCurrency(project.start)} | reinvest ${formatExactPercent(project.reinvest)} | horizon ${project.horizonDays} days | payout lag ${project.payoutLagDays} days | round budget ${project.roundBudget === null ? 'none' : formatCurrency(project.roundBudget)} | ${project.trials} trials\n`,
            );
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

            const outlook = purchaseOutlookText(ENGINE_TEXT, out.buyingPolicy);
            const isNothingBought =
                nothingBoughtText(ENGINE_TEXT, out.buyingPolicy) !== null;
            if (!isNothingBought) printSummary(out);
            if (outlook !== null) ui.warn(outlook);
            ui.muted(
                `  ${projectionAssumptionsText(ENGINE_TEXT, out.assumptions)}`,
            );
            ui.muted(`  ${bankrollPolicyText(ENGINE_TEXT, out.buyingPolicy)}`);
            if (timelineInputs.replayTally !== undefined) {
                for (const line of replayTallyLines(
                    timelineInputs.replayTally,
                )) {
                    ui.muted(line);
                }
            }

            if (isNothingBought) return;

            ui.muted('\n  month ends (spend and payouts are P50 per month):');
            const monthTable = new TablePrinter([
                { align: 'right', label: 'month', width: 6 },
                { align: 'right', label: 'day', width: 5 },
                { align: 'right', label: 'bankroll P10', width: 14 },
                { align: 'right', label: 'bankroll P50', width: 14 },
                { align: 'right', label: 'bankroll P90', width: 14 },
                { align: 'right', label: 'payouts', width: 12 },
                { align: 'right', label: 'spend', width: 12 },
            ]);
            monthTable.printHeader();
            for (const row of projectMonthEndCells(out)) {
                monthTable.printRow(row);
            }

            ui.muted(
                '\n  deterministic illustration, not a forecast (constant multiple, no caps, no variance):',
            );
            const illustration = closedFormIllustration(project);
            ui.note(illustration);
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

export function closedFormIllustration(
    project: Pick<BankrollProjectInputs, 'horizonDays' | 'reinvest' | 'start'>,
): string {
    const illustration = bankrollCompoundingIllustration(
        project.start,
        project.reinvest,
        project.horizonDays,
    );
    if (illustration === null) {
        return 'n/a: reinvestment is 0, so there is no compounding cycle to illustrate';
    }
    return illustration.quantity.value === null
        ? 'n/a'
        : `${formatCurrency(illustration.quantity.value)} at a ${illustration.multiple.toFixed(2)}x / ${illustration.cycleDays}-day illustrative cycle (assumed: multiple = 1 + the reinvest fraction, cycle = one trading month)`;
}

export function projectMonthEndCells(
    out: BankrollTimelineResult,
): readonly (readonly string[])[] {
    return projectionMonthEnds(out).map((row) => [
        String(row.month),
        String(row.day),
        formatCurrency(row.cashP10),
        formatCurrency(row.cashP50),
        formatCurrency(row.cashP90),
        formatCurrency(row.payoutsP50),
        formatCurrency(row.spendP50),
    ]);
}

export function projectSummaryRows(
    out: BankrollTimelineResult,
): readonly (readonly [string, string])[] {
    const lastIndex = out.days.length - 1;
    return [
        [
            'bankroll (P10 / P50 / P90)',
            `${formatCurrency(out.cashP10[lastIndex] ?? 0)} / ${formatCurrency(out.cashP50[lastIndex] ?? 0)} / ${formatCurrency(out.cashP90[lastIndex] ?? 0)}`,
        ],
        [
            'cumulative spend (P50)',
            formatCurrency(out.cumulativeSpendP50[lastIndex] ?? 0),
        ],
        [
            'cumulative spend (P90)',
            formatCurrency(out.cumulativeSpendP90[lastIndex] ?? 0),
        ],
        [
            'cumulative payouts (P50)',
            formatCurrency(out.payoutP50[lastIndex] ?? 0),
        ],
        ['withdrawn (P50)', formatCurrency(out.withdrawnP50[lastIndex] ?? 0)],
        ['cards bought (median)', out.cardsBoughtP50.toFixed(1)],
        [
            'multiple (P50 cash / start)',
            multipleLabel(out.cashP50[0] ?? 0, out.cashP50[lastIndex] ?? 0),
        ],
        ['path ruin', formatSimulatedShare(out.pathRuin, out.trials)],
        [
            'P(final net < 0)',
            formatSimulatedShare(out.pFinalNetNegative, out.trials),
        ],
        [
            'measured cycle days',
            out.measuredCycleDays === null
                ? 'n/a: no card ever paid out'
                : out.measuredCycleDays.toFixed(1),
        ],
    ];
}

function multipleLabel(start: number, end: number): string {
    return start <= 0 ? 'n/a' : `${(end / start).toFixed(2)}x`;
}

function printSummary(out: BankrollTimelineResult): void {
    const table = new TablePrinter([
        { align: 'left', label: '', width: 22 },
        { label: '', width: 0 },
    ]);
    for (const row of projectSummaryRows(out)) {
        table.printRow(row);
    }
}
