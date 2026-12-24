import { describe, expect, it } from 'vitest';

import {
    parseTradeFile,
    TradeFileError,
    tradeFileText,
} from '~/lib/prop-calculator/replay';

import { tradeOn } from './replayFixtures';

const HEADER =
    'strategy,entry_time,exit_time,result_r,worst_open_r,best_open_r,stop_points,cost_r,side,instrument,half,cost_alt_r';
const ROW =
    'orb,2024-01-08T14:35:00Z,2024-01-08T15:00:00Z,-1.05,-1.05,0.4,25.5,0.05,long,MNQ,B,0.02';

function parse(...rows: string[]): ReturnType<typeof parseTradeFile> {
    return parseTradeFile([HEADER, ...rows].join('\n'), 'trades.csv');
}

describe('parseTradeFile', () => {
    it('reads one row per trade with its instrument and both costs', () => {
        expect(parse(ROW)).toEqual([
            {
                bestOpenR: 0.4,
                costAltR: 0.02,
                costR: 0.05,
                entryTime: Date.parse('2024-01-08T14:35:00Z'),
                exitTime: Date.parse('2024-01-08T15:00:00Z'),
                instrument: 'MNQ',
                resultR: -1.05,
                stopLossR: 1.05,
                stopPoints: 25.5,
                strategy: 'orb',
                worstOpenR: -1.05,
            },
        ]);
    });

    it('sorts by entry time', () => {
        const earlier = ROW.replace('orb', 'gap').replaceAll(
            '2024-01-08',
            '2024-01-05',
        );
        expect(parse(ROW, earlier).map(({ strategy }) => strategy)).toEqual([
            'gap',
            'orb',
        ]);
    });

    it.each([
        ['2024-01-08T14:35:00Z', '2024-01-08T14:35:00', 'entry_time'],
        ['2024-01-08T15:00:00Z', '2024-01-08T14:00:00Z', 'exit_time is before'],
        [',-1.05,-1.05,', ',-1.05,-0.2,', 'worst_open_r is above'],
        [',0.4,25.5', ',-1.3,25.5', 'best_open_r is below'],
        [',25.5,', ',0,', 'stop_points'],
        [',-1.05,-1.05,', ',,-1.05,', 'result_r'],
    ])('refuses %s written as %s and names the row', (from, to, message) => {
        const read = (): unknown => parse(ROW, ROW.split(from).join(to));
        expect(read).toThrow(TradeFileError);
        expect(read).toThrow(/row 3/);
        expect(read).toThrow(message);
    });

    it('names missing and unknown columns', () => {
        expect(() => parseTradeFile('strategy\norb', 'a.csv')).toThrow(
            'missing column(s) entry_time',
        );
        expect(() =>
            parseTradeFile(`${HEADER},pnl\n${ROW},3`, 'a.csv'),
        ).toThrow('unknown column(s) pnl');
    });

    it('reads back what the file writer writes', () => {
        const trades = [tradeOn('2024-01-08', 14, 2)];
        expect(parseTradeFile(tradeFileText(trades), 'a.csv')).toEqual(trades);
    });
});
