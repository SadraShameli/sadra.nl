import { NextIntlClientProvider } from 'next-intl';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PayoutPlannerView } from '~/app/[locale]/(app)/prop-calculator/(tools)/payout-planner/PayoutPlannerView';
import { PositionSizeView } from '~/app/[locale]/(app)/prop-calculator/(tools)/position-size/PositionSizeView';
import { PositionSizeUrlParameter } from '~/app/[locale]/(app)/prop-calculator/_components/positionSize/positionSizeUrlState';
import { Locale } from '~/lib/i18n/Locale';
import { messagesIn } from '~/lib/i18n/messages';
import {
    type ScopedNamespace,
    sectionCatalog,
    sharedCatalog,
} from '~/lib/i18n/messageScope';
import { PayoutPlannerUrlParameter } from '~/lib/schemas/payoutPlannerUrlParameter';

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
    '~/app/[locale]/(app)/prop-calculator/_components/ToolPageHeading',
    () => ({ ToolPageHeading: () => null }),
);

vi.mock(
    '~/app/[locale]/(app)/prop-calculator/_components/useCachedWorkerTask',
    async () => {
        const { WorkerTaskPhase } =
            await import('~/app/[locale]/(app)/prop-calculator/_components/workerTaskState');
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

function inDutch(
    children: ReactNode,
    namespaces: readonly ScopedNamespace[],
): ReactNode {
    const shared = sharedCatalog(dutch);
    const section = sectionCatalog(dutch, namespaces);
    return (
        <NextIntlClientProvider
            locale={Locale.Dutch}
            messages={{
                ...shared,
                ...section,
                errors: { ...shared.errors, ...section.errors },
            }}
            timeZone="Europe/Amsterdam"
        >
            {children}
        </NextIntlClientProvider>
    );
}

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
            root.render(inDutch(<PositionSizeView />, LAYOUT_NAMESPACES)),
        );
        const text = container.textContent.replaceAll('\u{A0}', ' ');
        expect(text).toContain('Risico per trade ($)');
        expect(text).toContain('bij een stop van 7,5 punten');
        expect(text).toContain('$ 475,50');
        expect(text).not.toMatch(MESSAGE_KEY);
    });

    it('writes the payout readiness in Dutch', () => {
        harness.query = new URLSearchParams({
            [PayoutPlannerUrlParameter.RequestSize]: '1500',
        }).toString();
        act(() =>
            root.render(
                inDutch(<PayoutPlannerView />, [
                    ...LAYOUT_NAMESPACES,
                    ...scopedNamespaces(
                        '(tools)',
                        'payout-planner',
                        'page.tsx',
                    ),
                ]),
            ),
        );
        const text = container.textContent.replaceAll('\u{A0}', ' ');
        expect(text).toContain('Gereedheid');
        expect(text).toContain('Route naar de payout');
        expect(text).toContain('funded risico $ ');
        expect(text).not.toMatch(MESSAGE_KEY);
    });
});
