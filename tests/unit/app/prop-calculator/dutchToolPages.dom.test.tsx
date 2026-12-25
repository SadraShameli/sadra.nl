import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PayoutPlannerView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/payout-planner/PayoutPlannerView';
import { PositionSizeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/position-size/PositionSizeView';
import { storedAccountText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerStoredAccount';
import { PositionSizeUrlParameter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import { QueryErrorNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/QueryErrorNotice';
import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import { type ScopedNamespace } from '~/lib/i18n/sectionCatalog';
import { dollars } from '~/lib/prop-calculator';
import { NO_PERSONAL_CAPS } from '~/lib/prop-calculator/advisor';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';

import { withPageMessages } from '../../../stubs/withMessages';
import { propCalculatorAppDir } from './appPageFiles';
import { sourceText } from './toolPageFiles';

const harness = vi.hoisted(() => ({ query: '' }));

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(harness.query),
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({ data: null, error: null, isPending: false }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: { get: { query: () => ({ data: undefined }) } },
            },
        },
    });
});

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({ ToolPageHeading: () => null }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useCachedWorkerTask',
    async () => {
        const { WorkerTaskPhase } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/workerTaskState');
        return {
            useCachedWorkerTask: () => ({
                state: { phase: WorkerTaskPhase.Idle },
            }),
        };
    },
);

const dutch = messagesIn(Locale.Dutch);

const MESSAGE_KEY =
    /\bprop(?:AccountDetail|Accounts|Engine|ToolPages|Tools)\./u;

function scopedNamespaces(...segments: string[]): readonly ScopedNamespace[] {
    const [, list = ''] =
        /<ScopedMessages\s+namespaces=\{\[([^\]]*)\]\}/u.exec(
            sourceText(propCalculatorAppDir(...segments)),
        ) ?? [];
    const names = new Set(
        list.matchAll(/'(\w+)'/gu).map(([, name = '']) => name),
    );
    return (Object.keys(dutch) as ScopedNamespace[]).filter((name) =>
        names.has(name),
    );
}

const LAYOUT_NAMESPACES = scopedNamespaces('(tools)', 'layout.tsx');

describe('the tool pages in Dutch, with only the texts their pages send', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('writes the position size with Dutch text and figures', () => {
        harness.query = new URLSearchParams({
            [PositionSizeUrlParameter.Instrument]: 'NQ',
            [PositionSizeUrlParameter.Risk]: '475.5',
            [PositionSizeUrlParameter.Stop]: '7.5',
        }).toString();
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    LAYOUT_NAMESPACES,
                    <PositionSizeView />,
                ),
            ),
        );
        const text = container.textContent.replaceAll('\u{A0}', ' ');
        expect(text).toContain('Risico per trade ($)');
        expect(text).toContain('een stop van 7,5 punten;');
        expect(text).toContain('$ 475,50');
        expect(text).not.toMatch(MESSAGE_KEY);
    });

    it('asks in Dutch for the balance a later payout needs and lists the stored account', () => {
        harness.query = new URLSearchParams({
            [PayoutPlannerUrlParameter.Balance]: '57000',
            [PayoutPlannerUrlParameter.Payouts]: '1',
            [PayoutPlannerUrlParameter.Plan]: 'tradeify-50000-select-flex',
            [PayoutPlannerUrlParameter.QualifyingDays]: '10',
            [PayoutPlannerUrlParameter.StoredAccount]: storedAccountText({
                cumulativePayout: null,
                dashboardFloor: dollars(50_100),
                fundedResetsUsed: null,
                highestEodBalance: null,
                highestIntradayBalance: null,
                paidPayoutsSinceLastLiveAccount: 0,
                pendingPayoutCounts: {
                    otherAccountsPendingPayoutCount: 0,
                    pendingPayoutCount: 0,
                },
                policy: {
                    payoutRequestOverride: null,
                    personalCaps: NO_PERSONAL_CAPS,
                    personalDll: null,
                    retainedCushionRequest: null,
                },
                snapshotOn: '2026-12-10',
                tradingDays: null,
            }),
        }).toString();
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    [
                        ...LAYOUT_NAMESPACES,
                        ...scopedNamespaces(
                            '(tools)',
                            'payout-planner',
                            'page.tsx',
                        ),
                    ],
                    <PayoutPlannerView />,
                ),
            ),
        );
        const text = container.textContent.replaceAll('\u{A0}', ' ');
        expect(text).toContain(
            'Vul het saldo na de laatste payout in. Dit plan telt de winst sindsdien.',
        );
        expect(text).toContain('Saldo na de laatste payout ($)');
        expect(text).toContain('Uit je account');
        expect(text).toContain('Drawdownlimiet$ 50.100');
        expect(text).toContain('Mijn account niet gebruiken');
        expect(text).not.toMatch(MESSAGE_KEY);
    });

    it('sends the bankroll page the texts of the notice for realized figures that failed to load', () => {
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    [
                        ...LAYOUT_NAMESPACES,
                        ...scopedNamespaces('(tools)', 'bankroll', 'page.tsx'),
                    ],
                    <QueryClientProvider client={new QueryClient()}>
                        <QueryErrorNotice canRetry message="mislukt" />
                    </QueryClientProvider>,
                ),
            ),
        );
        expect(container.textContent).toContain('mislukt');
        expect(container.textContent).not.toMatch(MESSAGE_KEY);
    });

    it('writes the payout readiness in Dutch', () => {
        harness.query = new URLSearchParams({
            [PayoutPlannerUrlParameter.RequestSize]: '1500',
        }).toString();
        act(() =>
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    [
                        ...LAYOUT_NAMESPACES,
                        ...scopedNamespaces(
                            '(tools)',
                            'payout-planner',
                            'page.tsx',
                        ),
                    ],
                    <PayoutPlannerView />,
                ),
            ),
        );
        const text = container.textContent.replaceAll('\u{A0}', ' ');
        expect(text).toContain('Kun je een payout aanvragen?');
        expect(text).toContain('Je volgende payout');
        expect(text).toContain('hele contracten');
        expect(text).not.toMatch(MESSAGE_KEY);
    });
});
