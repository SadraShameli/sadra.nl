import type { PrepCheckKey } from '~/lib/trading/types';

export interface PrepCheckMeta {
    readonly hint: string;
    readonly label: string;
}

export const PREP_CHECK_META: Readonly<Record<PrepCheckKey, PrepCheckMeta>> = {
    accountRiskReset: {
        hint: 'Risk per trade reset, max trades for today decided.',
        label: 'Account risk reset',
    },
    economicEventsChecked: {
        hint: 'Reviewed today’s news calendar and flagged times to avoid.',
        label: 'Economic events checked',
    },
    htfBiasConfirmed: {
        hint: 'Weekly and daily bias still match what was on the chart yesterday.',
        label: 'HTF bias confirmed',
    },
    journalReviewed: {
        hint: 'Read yesterday’s assessments, noted what to repeat or avoid.',
        label: 'Journal reviewed',
    },
    keyLevelsMarked: {
        hint: 'PD arrays, swing points, and liquidity pools drawn on every timeframe.',
        label: 'Key levels marked',
    },
    mentalCheckIn: {
        hint: 'Rested, focused, no off-screen distractions queued up.',
        label: 'Mental check-in',
    },
    setupPlanWritten: {
        hint: 'Concrete plan written down: DOL, entry trigger, invalidation.',
        label: 'Setup plan written',
    },
};
