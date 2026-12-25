import { z } from 'zod';

import { type AppRoute } from '~/lib/i18n/AppRoute';

const SAME_ORIGIN_PATH = /^\/(?![/\\])[^\\\p{Cc}]*$/u;

const EMPTY_QUERY_VALUES: ReadonlySet<unknown> = new Set(['', null, undefined]);

export const sameOriginRouteSchema = z.custom<AppRoute>(
    (value) => typeof value === 'string' && SAME_ORIGIN_PATH.test(value),
    'Must be a same-origin path',
);

export const routes = {
    accounting: {
        connections: '/profile/accounting/connections',
        index: '/profile/accounting',
        ledgers: '/profile/accounting/ledgers',
        mutations: '/profile/accounting/mutations',
        rules: '/profile/accounting/rules',
        run: (id: string) => `/profile/accounting/runs/${id}` as const,
        runs: '/profile/accounting/runs',
        transactions: '/profile/accounting/transactions',
        visualizations: '/profile/accounting/visualizations',
    },
    auth: {
        code: '/login/code',
        emailLink: '/login/email',
        error: '/auth-error',
        forgotPassword: '/forgot-password',
        login: '/login',
        resetPassword: '/reset-password',
        signup: '/signup',
        verifyRequest: '/verify-request',
    },
    contact: '/contact',
    home: '/',
    legal: {
        privacy: '/legal/privacy',
        terms: '/legal/terms',
    },
    lifting: {
        analytics: '/profile/lifting/analytics',
        body: '/profile/lifting/body',
        exercise: (slug: string) =>
            `/profile/lifting/exercises/${slug}` as const,
        exercises: '/profile/lifting/exercises',
        goals: '/profile/lifting/goals',
        history: '/profile/lifting/history',
        index: '/profile/lifting',
        log: '/profile/lifting/log',
        program: (slug: string) => `/profile/lifting/programs/${slug}` as const,
        programEdit: (slug: string) =>
            `/profile/lifting/programs/${slug}/edit` as const,
        programNew: '/profile/lifting/programs/new',
        programs: '/profile/lifting/programs',
        routines: '/profile/lifting/routines',
        settings: '/profile/lifting/settings',
        workout: (id: string) => `/profile/lifting/workouts/${id}` as const,
    },
    profile: {
        account: '/profile/account',
        index: '/profile',
        sensorHub: '/profile/sensor-hub',
        tradingPlans: '/profile/trading-plans',
        users: '/profile/users',
    },
    propCalculator: {
        accounts: {
            copyGroups: '/profile/prop-calculator/accounts/copy-groups',
            detail: (id: string) =>
                `/profile/prop-calculator/accounts/${id}` as const,
            edge: '/profile/prop-calculator/accounts/edge',
            edit: (id: string) =>
                `/profile/prop-calculator/accounts/${id}/edit` as const,
            firms: '/profile/prop-calculator/accounts/firms',
            import: '/profile/prop-calculator/accounts/import',
            index: '/profile/prop-calculator/accounts',
            ledger: '/profile/prop-calculator/accounts/ledger',
            new: '/profile/prop-calculator/accounts/new',
            nextSlot: '/profile/prop-calculator/accounts/next-slot',
            review: '/profile/prop-calculator/accounts/review',
            rounds: '/profile/prop-calculator/accounts/rounds',
            rulebook: '/profile/prop-calculator/accounts/rulebook',
        },
        analysis: '/profile/prop-calculator/analysis',
        bankroll: '/profile/prop-calculator/bankroll',
        cashFlow: '/profile/prop-calculator/cash-flow',
        compare: '/profile/prop-calculator/compare',
        fundedOptimizer: '/profile/prop-calculator/funded-optimizer',
        index: '/profile/prop-calculator',
        ladderLab: '/profile/prop-calculator/ladder-lab',
        live: '/profile/prop-calculator/live',
        payoutPlanner: '/profile/prop-calculator/payout-planner',
        planner: '/profile/prop-calculator/planner',
        positionSize: '/profile/prop-calculator/position-size',
        rules: '/profile/prop-calculator/rules',
        simulator: '/profile/prop-calculator/simulator',
        sizing: '/profile/prop-calculator/sizing',
        strategyLab: '/profile/prop-calculator/strategy-lab',
    },
    resume: {
        cv: (id: string) => `/profile/resume/cv/${id}` as const,
        cvNew: '/profile/resume/cv/new',
        index: '/profile/resume',
        pdf: (name: string) => `/profile/resume/${name}/pdf` as const,
    },
    tradeChecklist: {
        analytics: '/profile/trade-checklist/analytics',
        calendar: '/profile/trade-checklist/calendar',
        index: '/profile/trade-checklist',
        journal: '/profile/trade-checklist/journal',
        prep: '/profile/trade-checklist/prep',
    },
} as const;

export const apiRoutes = {
    accounting: {
        post: '/api/accounting/post',
        run: '/api/accounting/run',
    },
    health: '/api/health',
    recording: (id: number | string) => `/api/recording/${id}` as const,
    trpc: '/api/trpc',
} as const;

export const indexableRoutes: readonly string[] = [
    routes.home,
    routes.propCalculator.index,
    routes.propCalculator.simulator,
    routes.propCalculator.analysis,
    routes.propCalculator.bankroll,
    routes.propCalculator.sizing,
    routes.propCalculator.compare,
    routes.propCalculator.cashFlow,
    routes.propCalculator.ladderLab,
    routes.propCalculator.strategyLab,
    routes.propCalculator.planner,
    routes.propCalculator.positionSize,
    routes.propCalculator.fundedOptimizer,
    routes.propCalculator.rules,
    routes.propCalculator.live,
    routes.propCalculator.payoutPlanner,
    routes.contact,
    routes.legal.privacy,
    routes.legal.terms,
];

export const PRIVATE_PREFIXES: readonly string[] = [
    routes.profile.index,
    routes.propCalculator.accounts.index,
];

export const PUBLIC_PREFIXES: readonly string[] = [routes.propCalculator.index];

export const disallowedCrawlPaths: readonly string[] = [
    '/api/',
    routes.auth.error,
    ...PRIVATE_PREFIXES,
];

export type PathWithQuery<P extends string> = `${P}?${string}` | P;

export function parseSameOriginRoute(path: string): AppRoute {
    return sameOriginRouteSchema.parse(path);
}

export function sameOriginRoute(pathname: string, query: string): AppRoute {
    return parseSameOriginRoute(
        query === '' ? pathname : `${pathname}?${query}`,
    );
}

export function withQuery<const P extends string>(
    path: P,
    parameters: Record<string, null | number | string | undefined>,
): PathWithQuery<P> {
    const entries = Object.entries(parameters).filter(
        ([, v]) => !EMPTY_QUERY_VALUES.has(v),
    );
    if (entries.length === 0) return path;
    const qs = new URLSearchParams(
        entries.map(([k, v]) => [k, String(v)]),
    ).toString();
    return `${path}?${qs}` as const;
}
