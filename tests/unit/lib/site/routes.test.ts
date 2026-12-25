import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { isPrivatePath } from '~/lib/site/privateRoutes';
import {
    apiRoutes,
    disallowedCrawlPaths,
    indexableRoutes,
    PRIVATE_PREFIXES,
    routes,
    sameOriginRoute,
    withQuery,
} from '~/lib/site/routes';

const APP_ROOT = path.join(process.cwd(), 'src', 'app', '[locale]');

const MISSING_PAGE_SEGMENT = '[...missing]';

function pageRoutes(): ReadonlyMap<string, string> {
    const found = new Map<string, string>();
    const walk = (directory: string, segments: readonly string[]) => {
        for (const entry of readdirSync(directory)) {
            const full = path.join(directory, entry);
            if (entry === MISSING_PAGE_SEGMENT) continue;
            if (statSync(full).isDirectory()) {
                const isGroup = entry.startsWith('(') && entry.endsWith(')');
                walk(full, isGroup ? segments : [...segments, entry]);
            } else if (entry === 'page.tsx') {
                found.set(`/${segments.join('/')}`, full);
            }
        }
    };
    walk(APP_ROOT, []);
    return found;
}

function propCalculatorToolRoutes(): string[] {
    return Object.values(routes.propCalculator).filter(
        (route) => typeof route === 'string',
    );
}

describe('page access', () => {
    const publicPages = new Set<string>([
        ...indexableRoutes,
        ...Object.values(routes.auth),
    ]);
    const pages = pageRoutes();

    it('classifies every app page as public or protected', () => {
        const unclassified = pages
            .keys()
            .filter((route) => publicPages.has(route) === isPrivatePath(route));
        expect(unclassified.toArray()).toEqual([]);
    });

    it('keeps only protected prefixes that still have pages', () => {
        for (const prefix of PRIVATE_PREFIXES) {
            expect(pages.has(prefix), prefix).toBe(true);
        }
    });

    it('matches server guards to protected pages, including dynamic routes', () => {
        for (const [route, file] of pages) {
            const source = readFileSync(file, 'utf8');
            const isGuarded =
                /\b(?:requireAdminUser|requireRootUser|requireSessionUser|openAccountPage)\s*\(/u.test(
                    source,
                );
            expect(isPrivatePath(route), route).toBe(isGuarded);
        }
    });
});

describe('routes', () => {
    it('declares stable string constants at every leaf', () => {
        expect(routes.home).toBe('/');
        expect(routes.auth.login).toBe('/login');
        expect(routes.tradeChecklist.journal).toBe(
            '/profile/trade-checklist/journal',
        );
        expect(routes.legal.privacy).toBe('/legal/privacy');
    });
});

describe('routes.propCalculator', () => {
    it('pins the hub and every tool route', () => {
        expect(routes.propCalculator.index).toBe('/profile/prop-calculator');
        expect(routes.propCalculator.simulator).toBe(
            '/profile/prop-calculator/simulator',
        );
        expect(routes.propCalculator.analysis).toBe(
            '/profile/prop-calculator/analysis',
        );
        expect(routes.propCalculator.sizing).toBe(
            '/profile/prop-calculator/sizing',
        );
        expect(routes.propCalculator.compare).toBe(
            '/profile/prop-calculator/compare',
        );
        expect(routes.propCalculator.cashFlow).toBe(
            '/profile/prop-calculator/cash-flow',
        );
        expect(routes.propCalculator.ladderLab).toBe(
            '/profile/prop-calculator/ladder-lab',
        );
        expect(routes.propCalculator.strategyLab).toBe(
            '/profile/prop-calculator/strategy-lab',
        );
        expect(routes.propCalculator.planner).toBe(
            '/profile/prop-calculator/planner',
        );
        expect(routes.propCalculator.positionSize).toBe(
            '/profile/prop-calculator/position-size',
        );
        expect(routes.propCalculator.fundedOptimizer).toBe(
            '/profile/prop-calculator/funded-optimizer',
        );
        expect(routes.propCalculator.bankroll).toBe(
            '/profile/prop-calculator/bankroll',
        );
        expect(routes.propCalculator.live).toBe(
            '/profile/prop-calculator/live',
        );
        expect(routes.propCalculator.rules).toBe(
            '/profile/prop-calculator/rules',
        );
        expect(routes.propCalculator.payoutPlanner).toBe(
            '/profile/prop-calculator/payout-planner',
        );
    });

    it('pins every accounts route', () => {
        const { accounts } = routes.propCalculator;
        expect(accounts.index).toBe('/profile/prop-calculator/accounts');
        expect(accounts.new).toBe('/profile/prop-calculator/accounts/new');
        expect(accounts.detail('abc-123')).toBe(
            '/profile/prop-calculator/accounts/abc-123',
        );
        expect(accounts.edit('abc-123')).toBe(
            '/profile/prop-calculator/accounts/abc-123/edit',
        );
        expect(accounts.review).toBe(
            '/profile/prop-calculator/accounts/review',
        );
        expect(accounts.ledger).toBe(
            '/profile/prop-calculator/accounts/ledger',
        );
        expect(accounts.import).toBe(
            '/profile/prop-calculator/accounts/import',
        );
        expect(accounts.rulebook).toBe(
            '/profile/prop-calculator/accounts/rulebook',
        );
        expect(accounts.copyGroups).toBe(
            '/profile/prop-calculator/accounts/copy-groups',
        );
        expect(accounts.nextSlot).toBe(
            '/profile/prop-calculator/accounts/next-slot',
        );
        expect(accounts.edge).toBe('/profile/prop-calculator/accounts/edge');
        expect(accounts.rounds).toBe(
            '/profile/prop-calculator/accounts/rounds',
        );
        expect(accounts.firms).toBe('/profile/prop-calculator/accounts/firms');
    });

    it('keeps the hub, not the whole object, in the indexable list', () => {
        expect(indexableRoutes).toContain('/profile/prop-calculator');
        expect(
            indexableRoutes.every((route) => typeof route === 'string'),
        ).toBe(true);
    });

    it('lists the hub and every tool page that exists in the sitemap, once each', () => {
        const pages = pageRoutes();
        const shipped = propCalculatorToolRoutes().filter((route) =>
            pages.has(route),
        );
        expect(shipped).toContain(routes.propCalculator.index);
        expect(shipped).toContain(routes.propCalculator.simulator);
        for (const route of shipped) {
            expect(
                indexableRoutes.filter((indexed) => indexed === route),
            ).toHaveLength(1);
        }
    });

    it('never sends crawlers to a tool route that has no page yet', () => {
        const pages = pageRoutes();
        const unshipped = new Set(
            propCalculatorToolRoutes().filter((route) => !pages.has(route)),
        );
        expect(indexableRoutes.filter((route) => unshipped.has(route))).toEqual(
            [],
        );
    });

    it('keeps the private accounts area out of crawlers', () => {
        const { accounts } = routes.propCalculator;
        expect(disallowedCrawlPaths).toContain(accounts.index);
        expect(
            indexableRoutes.filter(
                (route) =>
                    route === accounts.index ||
                    route.startsWith(`${accounts.index}/`),
            ),
        ).toEqual([]);
    });
});

describe('apiRoutes.recording', () => {
    it('builds /api/recording/:id', () => {
        expect(apiRoutes.recording(7)).toBe('/api/recording/7');
        expect(apiRoutes.recording('42')).toBe('/api/recording/42');
    });
});

describe('indexableRoutes', () => {
    it('includes home and excludes profile/auth pages', () => {
        expect(indexableRoutes).toContain(routes.home);
        expect(indexableRoutes).not.toContain(routes.profile.index);
        expect(indexableRoutes).not.toContain(routes.auth.login);
    });

    it('contains no duplicates', () => {
        expect(new Set(indexableRoutes).size).toBe(indexableRoutes.length);
    });

    it('excludes every authenticated route', () => {
        expect(indexableRoutes.filter(isPrivatePath)).toEqual([]);
    });

    it('lists only routes that resolve to a page', () => {
        const pages = pageRoutes();
        expect(indexableRoutes.filter((route) => !pages.has(route))).toEqual(
            [],
        );
    });
});

describe('disallowedCrawlPaths', () => {
    it('disallows authenticated/internal paths', () => {
        expect(disallowedCrawlPaths).toContain('/api/');
        expect(disallowedCrawlPaths).toContain(routes.profile.index);
        expect(disallowedCrawlPaths).toContain(routes.auth.error);
    });
});

describe('withQuery', () => {
    it('returns the bare path when no params are set', () => {
        expect(withQuery('/profile', {})).toBe('/profile');
    });

    it('drops null, undefined and empty-string params', () => {
        const out = withQuery('/profile', {
            empty: '',
            error: null,
            success: undefined,
            tab: 'trading-plan',
        });
        expect(out).toBe('/profile?tab=trading-plan');
    });

    it('coerces number values to strings', () => {
        expect(withQuery('/foo', { plan: 42 })).toBe('/foo?plan=42');
    });

    it('encodes unsafe characters in values', () => {
        const out = withQuery('/foo', { q: 'a b&c=d' });
        expect(out).toBe('/foo?q=a+b%26c%3Dd');
    });

    it('returns the bare path when every value is dropped', () => {
        expect(withQuery('/foo', { error: undefined, success: null })).toBe(
            '/foo',
        );
    });
});

describe('sameOriginRoute', () => {
    it('builds an in-app route whose query outgrows the callback URL cap', () => {
        const query = `lab=${'a'.repeat(1200)}`;
        expect(sameOriginRoute(routes.propCalculator.strategyLab, query)).toBe(
            `${routes.propCalculator.strategyLab}?${query}`,
        );
    });

    it('rejects a path that would leave the origin', () => {
        expect(() => sameOriginRoute('//evil.com', '')).toThrow();
        expect(() => sameOriginRoute(String.raw`/\evil.com`, '')).toThrow();
    });
});
