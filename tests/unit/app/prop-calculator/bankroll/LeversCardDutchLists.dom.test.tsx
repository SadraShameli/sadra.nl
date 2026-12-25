import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LeversCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/LeversCard';
import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';
import { CardWithFields } from './CardWithFields';

const harness = vi.hoisted(() => ({
    buildRequest: (_runId: number): unknown => null,
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useBankrollVariant',
    () => ({ useBankrollVariant: () => ({ variant: {} }) }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/useToolsRequest',
    async () => {
        const { ToolsWorkerPhase } =
            await import('~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker');
        return {
            useToolsRequest: (
                _requestKey: null | string,
                buildRequest: (runId: number) => unknown,
            ) => {
                harness.buildRequest = buildRequest;
                return {
                    cancel: vi.fn(),
                    run: vi.fn(),
                    state: { phase: ToolsWorkerPhase.Idle },
                };
            },
        };
    },
);

describe('the lists of the levers card in Dutch', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <CardWithFields card={LeversCard} query="bkb=5000" />,
                ),
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    function field(name: string): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>(
            `#bankroll-levers-${name}`,
        );
        if (input === null) throw new Error(`no ${name} field`);
        return input;
    }

    it('runs nothing for the trade counts "3,4" and says why', () => {
        typeInto(field('trades-per-day'), '3,4');
        expect(harness.buildRequest(1)).toBeNull();
        expect(field('trades-per-day').getAttribute('aria-invalid')).toBe(
            'true',
        );
        expect(container.textContent).toContain(
            'Vul hele getallen van 1 tot en met 50 in, met puntkomma’s ertussen.',
        );
    });

    it('sends the counts, risks and request sizes it reads', () => {
        typeInto(field('trades-per-day'), '3; 4');
        typeInto(field('risks'), '312,50; 1.400');
        typeInto(field('request-sizes'), '1.000, 2.500');
        expect(harness.buildRequest(1)).toMatchObject({
            requestSizes: [1000, 2500],
            risks: [312.5, 1400],
            tradesPerDay: [3, 4],
        });
    });
});
