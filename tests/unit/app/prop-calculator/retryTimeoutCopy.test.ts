import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
    inputHint,
    kpiDescription,
    panelDescription,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';

import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';

const COMPONENTS_ROOT = path.join(
    process.cwd(),
    'src',
    'app',
    '[locale]',
    '(dashboard)',
    'profile',
    'prop-calculator',
    '_components',
);

function componentSource(fileName: string): string {
    return readFileSync(path.join(COMPONENTS_ROOT, fileName), 'utf8');
}

describe('Cash Flow Over Time popover describes the timeline retry model (N-12)', () => {
    const text = panelDescription(TOOL_PAGES_TEXT, 'cashFlow');

    it('no longer claims a failed eval is retried at full price with no discounted resets', () => {
        expect(text).not.toContain('full price');
        expect(text).not.toContain('no discounted resets');
    });

    it('says a failed attempt is retried at the cheaper of a reset and a re-buy, with the reset coupon applied', () => {
        expect(text).toContain(
            'retry each failed attempt, bust or timeout, at the cheaper of a reset (after your reset discount) and a fresh re-buy',
        );
    });

    it('says the bundle discount applies only to the first card in each account slot', () => {
        expect(text).toContain(
            "the bundle discount applies only to each account slot's first card, on its first eval purchase and its activation",
        );
    });

    it('is what the panel renders, with no stale copy left inline', () => {
        const source = componentSource('CashFlowPanel.tsx');
        expect(source).toMatch(/panelDescription\(\s*\w+,\s*'cashFlow',?\s*\)/);
        expect(source).not.toContain('retry at full price');
    });
});

describe('Max eval days hint and the fees KPI follow T29: a timed-out attempt is retried like a bust (N-61)', () => {
    it('the hint says an attempt at the limit fails and is retried, and only a last-attempt timeout makes a timed-out trial', () => {
        expect(inputHint(TOOL_PAGES_TEXT, 'maxEvalDays')).not.toContain(
            'count as timeouts',
        );
        expect(inputHint(TOOL_PAGES_TEXT, 'maxEvalDays')).toBe(
            'An attempt that hits this limit is a failed attempt: it is retried while attempts remain, and a trial counts as a timeout only if its last attempt times out',
        );
    });

    it('the hint is what the Max eval days field renders, with no stale copy left inline', () => {
        const source = componentSource('TradingInputs.tsx');
        expect(source).toMatch(/inputHint\(\s*\w+,\s*'maxEvalDays',?\s*\)/);
        expect(source).not.toContain('count as timeouts');
    });

    it('the fees KPI averages over timed-out trials too and bills a retry for a timed-out attempt', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'totalCost')).toContain(
            'averaged across every trial, whether it passed, busted or timed out',
        );
        expect(kpiDescription(TOOL_PAGES_TEXT, 'totalCost')).toContain(
            'each failed attempt, bust or timeout',
        );
    });

    it('the monthly net KPI averages over timed-out trials too, matching the fees KPI', () => {
        expect(kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet')).not.toContain(
            'averaged across passes and busts',
        );
        expect(kpiDescription(TOOL_PAGES_TEXT, 'monthlyNet')).toContain(
            'averaged across every trial, whether it passed, busted or timed out',
        );
    });
});
