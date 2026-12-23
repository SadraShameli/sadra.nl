import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountCreator } from '~/app/[locale]/(app)/prop-calculator/accounts/_components/AccountForm';
import { Locale } from '~/lib/i18n/Locale';
import { NO_PLAN_OPT_INS } from '~/lib/prop-calculator';

import { withMessages } from '../../../../stubs/withMessages';

const create = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
    usePathname: () => '/nl/prop-calculator/accounts/new',
    useRouter: () => ({ push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    const list = {
        query: () => ({
            data: [],
            error: null,
            isError: false,
            isPending: false,
        }),
    };
    const mutation = () => ({
        isPending: false,
        mutate: create,
        mutateAsync: create,
    });
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: {
                    create: { mutation },
                    list,
                    update: { mutation },
                },
                copyGroup: { list },
                externalFirm: { create: { mutation }, list },
                round: { list },
                snapshot: { create: { mutation } },
            },
        },
    });
});

describe('the account form in Dutch', () => {
    let container: HTMLElement;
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
                    <AccountCreator
                        initialFirm={null}
                        initialOptIns={NO_PLAN_OPT_INS}
                        initialPlan={null}
                    />,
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

    it('labels its fields and personal rules in Dutch', () => {
        const text = container.textContent;
        expect(text).toContain('Firm en plan');
        expect(text).toContain('Saldo op het dashboard');
        expect(text).toContain('Maximaal risico per trade');
        expect(text).toContain('(optioneel)');
        expect(text).toContain('Account toevoegen');
    });

    it('explains a missing label in Dutch and saves nothing', async () => {
        await act(async () => {
            container
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(container.textContent).toContain(
            'Vul een label in om dit account te herkennen, zoals “Apex 50K 1”.',
        );
        expect(container.textContent).not.toContain('error-text:');
        expect(toast.error).toHaveBeenCalledWith(
            'Herstel de gemarkeerde velden voordat je opslaat',
        );
        expect(create).not.toHaveBeenCalled();
    });
});
