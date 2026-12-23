import { type TextContext } from '~/lib/i18n/Translator';

import type {
    ConfluenceGroup,
    Grade,
    TradingPlanConfig,
    WeightCategory,
} from './types';

import {
    DOL_CONFLUENCE_KEYS,
    DOL_TYPE_VALUES,
    ENTRY_CONFLUENCE_KEYS,
    WEIGHT_CATEGORY_VALUES,
} from './types';

type ChecklistText = Pick<TextContext<'tradeChecklist'>, 't'>;

const KNOCKOUT_KEYS = [
    'distracted',
    'boredomHunt',
    'revengeOrFomo',
    'slNotProtected',
    'dolAlreadyTaken',
    'bothSidedLiquidity',
    'outsideMacroWindow',
] as const satisfies readonly (keyof TradingPlanConfig['knockouts'])[];

export interface KnockoutRule {
    readonly key: keyof TradingPlanConfig['knockouts'];
    readonly label: string;
}

export interface WeightCategoryText {
    readonly hint: string;
    readonly key: WeightCategory;
    readonly label: string;
}

export function confluenceGroups({ t }: ChecklistText): ConfluenceGroup[] {
    return [
        {
            items: [...ENTRY_CONFLUENCE_KEYS],
            label: t('labels.confluenceGroups.entry'),
        },
        {
            hint: t('labels.confluenceGroups.liquidityHint'),
            items: [...DOL_CONFLUENCE_KEYS],
            label: t('labels.confluenceGroups.liquidity'),
        },
    ];
}

export function knockoutRules({ t }: ChecklistText): readonly KnockoutRule[] {
    return KNOCKOUT_KEYS.map((key) => ({
        key,
        label: t(`labels.knockouts.${key}`),
    }));
}

export function weightCategories({
    t,
}: ChecklistText): readonly WeightCategoryText[] {
    return WEIGHT_CATEGORY_VALUES.map((key) => ({
        hint: t(`labels.weightHints.${key}`),
        key,
        label: t(`labels.weights.${key}`),
    }));
}

export const DEFAULT_DOL_TYPES = [...DOL_TYPE_VALUES];

export const PLAN_TIMEZONE = 'America/New_York';

const DEFAULT_WINDOWS = [
    { end: '10:10', id: 'w1', label: 'AM first', start: '09:50' },
    { end: '11:10', id: 'w2', label: 'AM second', start: '10:50' },
    { end: '14:10', id: 'w3', label: 'PM first', start: '13:50' },
    { end: '15:10', id: 'w4', label: 'PM second', start: '14:50' },
] as const satisfies TradingPlanConfig['windows'];

export const DEFAULT_PLAN: TradingPlanConfig = {
    knockouts: {
        boredomHunt: true,
        bothSidedLiquidity: true,
        distracted: true,
        dolAlreadyTaken: true,
        outsideMacroWindow: true,
        revengeOrFomo: true,
        slNotProtected: true,
    },
    risk: {
        evalDollars: 500,
        fundedDollars: 250,
        maxTradesPerWindow: 1,
    },
    setup: {
        allowedConfluences: [...ENTRY_CONFLUENCE_KEYS, ...DOL_CONFLUENCE_KEYS],
        allowedDolTypes: [...DOL_TYPE_VALUES],
        minRR: 2,
        requiredPdArrays: 3,
    },
    weights: {
        bias: 15,
        context: 10,
        dol: 15,
        entry: 15,
        mental: 15,
        rr: 10,
        sl: 10,
        state: 10,
    },
    windows: [...DEFAULT_WINDOWS],
};

export function defaultPlan({ t }: ChecklistText): TradingPlanConfig {
    return {
        ...DEFAULT_PLAN,
        windows: DEFAULT_WINDOWS.map((window) => ({
            ...window,
            label: t(`plan.windows.${window.id}`),
        })),
    };
}

export const GRADE_THRESHOLDS: {
    grade: Grade;
    min: number;
}[] = [
    { grade: 'A+', min: 90 },
    { grade: 'A', min: 85 },
    { grade: 'A-', min: 80 },
    { grade: 'B+', min: 75 },
    { grade: 'B', min: 70 },
    { grade: 'B-', min: 65 },
    { grade: 'C+', min: 60 },
    { grade: 'C', min: 55 },
    { grade: 'C-', min: 50 },
    { grade: 'D', min: 40 },
];
