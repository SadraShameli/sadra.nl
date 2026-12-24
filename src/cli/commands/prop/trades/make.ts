import { defineCommand } from 'citty';
import { writeFileSync } from 'node:fs';

import { failureText } from '~/cli/commands/prop/engineText';
import {
    readFraction,
    readInteger,
    readPositiveInteger,
    readPositiveNumber,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import { dayNumberOf } from '~/lib/prop-calculator';
import {
    fixedWinRateTrades,
    tradeFileText,
} from '~/lib/prop-calculator/replay';

const command = defineCommand({
    args: {
        days: {
            default: '5000',
            description: 'Trading days in the file',
            type: 'string',
        },
        from: {
            default: '2000-01-03',
            description: 'First date (YYYY-MM-DD)',
            type: 'string',
        },
        out: {
            description: 'File to write',
            required: true,
            type: 'string',
        },
        rr: { default: '2', description: 'Reward to risk', type: 'string' },
        seed: { default: '1', description: 'RNG seed', type: 'string' },
        'stop-points': {
            default: '10',
            description: 'Stop distance in points of every trade',
            type: 'string',
        },
        tpd: { default: '4', description: 'Trades a day', type: 'string' },
        winrate: {
            default: '0.4',
            description:
                'Share of winners; the file holds exactly this share, shuffled',
            type: 'string',
        },
    },
    meta: {
        description:
            'Write a trade file with a fixed win rate and no overlap, to check a replay against the win-rate engine',
        name: 'make',
    },
    run(context) {
        try {
            const { args } = context;
            const trades = fixedWinRateTrades({
                days: readPositiveInteger(args.days, 'days'),
                firstDay: dayNumberOf(args.from),
                rrRatio: readPositiveNumber(args.rr, 'rr'),
                seed: readInteger(args.seed, 'seed'),
                stopPoints: readPositiveNumber(
                    args['stop-points'],
                    'stop-points',
                ),
                tradesPerDay: readPositiveInteger(args.tpd, 'tpd'),
                winrate: readFraction(args.winrate, 'winrate'),
            });
            writeFileSync(args.out, tradeFileText(trades));
            ui.success(`wrote ${trades.length} trades to ${args.out}`);
        } catch (error) {
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;
