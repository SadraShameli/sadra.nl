import { defineCommand } from 'citty';

import { failureText } from '~/cli/commands/prop/engineText';
import {
    readReplayRun,
    replayArguments,
    replayHeaderLines,
    type ReplayRun,
} from '~/cli/commands/prop/replayFlags';
import {
    commissionArgument,
    monteCarloArguments,
    TablePrinter,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { formatPercent } from '~/lib/format';
import { edgeReportsOf } from '~/lib/prop-calculator/replay';

const command = defineCommand({
    args: {
        ...commissionArgument,
        instrument: monteCarloArguments.instrument,
        ...replayArguments,
    },
    meta: {
        description:
            'Read a trade file with the same checks as --trades and describe it per strategy',
        name: 'check',
    },
    run(context) {
        try {
            const run = readReplayRun(context.args, context.rawArgs);
            if (run === null)
                throw new TypeError('prop trades check needs --trades');
            ui.heading(run.source.path);
            for (const line of replayHeaderLines(run)) ui.muted(line);
            ui.muted(`  sha256 ${run.source.sha256}`);
            const table = new TablePrinter([
                { align: 'left', label: 'strategy', width: 32 },
                { label: 'trades', width: 8 },
                { label: 'winners', width: 9 },
                { label: 'mean win', width: 9 },
                { label: 'mean loss', width: 9 },
                { label: 'mean R', width: 8 },
                { label: 'cost R', width: 8 },
                { label: 'worst R', width: 9 },
                { label: 'median stop', width: 12 },
            ]);
            table.printHeader();
            for (const row of tradeFileRows(run)) table.printRow(row);
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

function tradeFileRows(run: ReplayRun): readonly string[][] {
    const { trades } = run.replay;
    return edgeReportsOf(trades).map((report) => {
        const own = trades.filter(
            (trade) => trade.strategy === report.strategy,
        );
        const stops = own
            .map((trade) => trade.stopPoints)
            .toSorted((a, b) => a - b);
        return [
            report.strategy,
            String(report.trades),
            formatPercent(report.winRate),
            report.meanWinnerR.toFixed(2),
            report.meanLoserR.toFixed(2),
            report.meanR.toFixed(3),
            (report.meanGrossR - report.meanR).toFixed(3),
            Math.min(...own.map((trade) => trade.worstOpenR)).toFixed(2),
            (stops[Math.floor(own.length / 2)] ?? 0).toFixed(2),
        ];
    });
}
