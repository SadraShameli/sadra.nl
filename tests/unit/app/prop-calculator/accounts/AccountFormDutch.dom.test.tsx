import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountCreator } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountForm';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import {
    findFirm,
    FirmId,
    NO_PLAN_OPT_INS,
    serializePlanId,
} from '~/lib/prop-calculator';

import { withMessages } from '../../../../stubs/withMessages';
import { typeInto } from '../../../components/formDialog';

const ACCOUNT_ID = '11111111-1111-4111-8111-111111111111';

const create = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
    usePathname: () => '/nl/profile/prop-calculator/accounts/new',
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
        create.mockReset();
        create.mockResolvedValue({ id: ACCOUNT_ID });
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <NavigationBlockerProvider>
                        <AccountCreator
                            initialFirm={null}
                            initialOptIns={NO_PLAN_OPT_INS}
                            initialPlan={null}
                        />
                    </NavigationBlockerProvider>,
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

    function field(id: string): HTMLInputElement {
        const input = container.querySelector<HTMLInputElement>(`#${id}`);
        if (input === null) throw new Error(`no input ${id}`);
        return input;
    }

    async function submit() {
        await act(async () => {
            container
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
    }

    it.each([
        ['personal-rule-maxRiskPerTradeCents', '1.450,50'],
        ['personal-rule-maxRiskPerTradeCents', '450.50'],
        ['snapshot-balanceCents', '50.450,50'],
    ])('accepts in %s the Dutch amount %s', async (id, typed) => {
        typeInto(field(id), typed);
        expect(field(id).value).toBe(typed);
        await submit();
        expect(field(id).getAttribute('aria-invalid')).toBe('false');
    });

    it.each([
        [
            'personal-rule-maxRiskPerTradeCents',
            '1,2,3',
            'Vul een dollarbedrag met maximaal 2 decimalen in',
        ],
        [
            'personal-rule-maxRiskPerTradeCents',
            '0',
            'Vul een bedrag boven $\u{A0}0 in',
        ],
        ['personal-rule-maxTradesPerDay', '0', 'Vul 1 of meer in'],
    ])('refuses in %s the text %s', async (id, typed, message) => {
        typeInto(field(id), typed);
        await submit();
        expect(field(id).getAttribute('aria-invalid')).toBe('true');
        expect(field(id).value).toBe(typed);
        expect(container.textContent).toContain(message);
        expect(create).not.toHaveBeenCalled();
    });

    it('saves the Dutch amounts in cents', async () => {
        const [plan] = findFirm(FirmId.TopStep)?.plans ?? [];
        if (plan === undefined) throw new Error('no Topstep plan');
        act(() => {
            root.render(
                withMessages(
                    Locale.Dutch,
                    <NavigationBlockerProvider>
                        <AccountCreator
                            initialFirm={FirmId.TopStep}
                            initialOptIns={NO_PLAN_OPT_INS}
                            initialPlan={serializePlanId(plan.id)}
                            key="with-plan"
                        />
                    </NavigationBlockerProvider>,
                ),
            );
        });
        const label = container.querySelector<HTMLInputElement>(
            'input[name="label"]',
        );
        if (label === null) throw new Error('no label field');
        typeInto(label, 'Topstep 50K 1');
        typeInto(field('personal-rule-maxRiskPerTradeCents'), '1.450,50');
        typeInto(field('snapshot-balanceCents'), '50.450,50');
        typeInto(field('snapshot-highestEodBalanceCents'), '50450.50');
        typeInto(field('snapshot-tradingDays'), '3');
        await submit();
        const saved = JSON.stringify(create.mock.calls);
        expect(saved).toContain('"maxRiskPerTradeCents":145050');
        expect(saved).toContain('"balanceCents":5045050');
        expect(saved).toContain('"highestEodBalanceCents":5045050');
    });
});
