import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AttemptThroughputCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/AttemptThroughputCard';
import { type AttemptThroughputCardModel } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { infoText } from '../infoPopover';

const MODEL: AttemptThroughputCardModel = {
    countingNote:
        'Attempt throughput counts started attempts; cost per attempt counts decided attempts only.',
    meanPerActiveFirmPerMonth: '1.00',
    meanPerMonth: '0.60',
    months: [
        { attempts: '2', key: '2026-05', month: '2026-05' },
        { attempts: '1', key: '2026-06', month: '2026-06' },
    ],
    perFirm: [
        {
            firm: 'Alpha Prop',
            key: 'alpha',
            meanPerMonth: '0.40',
            months: [
                { attempts: '2', key: '2026-05', month: '2026-05' },
                { attempts: '0', key: '2026-06', month: '2026-06' },
            ],
            sortValues: { meanPerMonth: 0.4 },
        },
        {
            firm: 'Beta Prop',
            key: 'beta',
            meanPerMonth: '0.20',
            months: [
                { attempts: '0', key: '2026-05', month: '2026-05' },
                { attempts: '1', key: '2026-06', month: '2026-06' },
            ],
            sortValues: { meanPerMonth: 0.2 },
        },
    ],
};

describe('AttemptThroughputCard', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows one table: a line per firm with its average and its months, newest first, and the total last', () => {
        act(() => {
            root.render(<AttemptThroughputCard model={MODEL} />);
        });
        expect(container.querySelectorAll('table')).toHaveLength(1);
        expect(
            [...container.querySelectorAll('tr')].map((tableRow) =>
                [...tableRow.querySelectorAll('th, td')].map(
                    (cell) => cell.textContent,
                ),
            ),
        ).toEqual([
            ['Firm', 'Average per month', 'Jun 2026', 'May 2026'],
            ['Alpha Prop', '0.40', '0', '2'],
            ['Beta Prop', '0.20', '1', '0'],
            [
                'All firms',
                MODEL.meanPerMonth,
                MODEL.months[1]?.attempts,
                MODEL.months[0]?.attempts,
            ],
        ]);
    });

    it('says in one line that throughput counts started attempts while cost per attempt counts decided ones', () => {
        act(() => {
            root.render(<AttemptThroughputCard model={MODEL} />);
        });
        expect(infoText(container, 'Attempts per month')).toContain(
            MODEL.countingNote,
        );
    });
});
