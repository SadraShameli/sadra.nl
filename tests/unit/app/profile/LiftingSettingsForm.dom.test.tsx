import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const harness = vi.hoisted(() => ({
    patches: [] as unknown[],
    refreshAnalytics: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                settings: {
                    update: {
                        mutation: (options: { onSuccess?: () => unknown }) => ({
                            isPending: false,
                            mutate: (
                                patch: unknown,
                                callOptions?: { onSuccess?: () => unknown },
                            ) => {
                                harness.patches.push(patch);
                                options.onSuccess?.();
                                callOptions?.onSuccess?.();
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({
                lifting: {
                    analytics: { invalidate: harness.refreshAnalytics },
                    settings: { get: { invalidate: vi.fn() } },
                },
            }),
        },
    });
});

const { LiftingSettingsForm } =
    await import('~/app/[locale]/(dashboard)/profile/_components/LiftingSettingsForm');

const INITIAL = {
    availablePlatesKg: [25, 20, 15, 10, 5, 2.5, 1.25],
    barWeightKg: 20,
    defaultRestSeconds: 90,
    unitDistance: 'm' as const,
    unitLength: 'cm' as const,
    unitWeight: 'kg' as const,
    userId: 'lifter',
    weekStart: 'mon' as const,
};

async function flush(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
}

describe('LiftingSettingsForm', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.patches = [];
        harness.refreshAnalytics.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <LiftingSettingsForm initial={INITIAL as never} />
                </NavigationBlockerProvider>,
            );
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function restInput(): HTMLInputElement {
        const label = [...container.querySelectorAll('label')].find(
            (candidate) => candidate.textContent === 'Default rest (seconds)',
        );
        const input = container.querySelector(
            `#${CSS.escape(label?.htmlFor ?? '')}`,
        );
        if (!(input instanceof HTMLInputElement)) {
            throw new TypeError('no default rest input');
        }
        return input;
    }

    async function typeRest(value: string): Promise<void> {
        act(() => {
            Reflect.set(
                HTMLInputElement.prototype,
                'value',
                value,
                restInput(),
            );
            restInput().dispatchEvent(new Event('input', { bubbles: true }));
        });
        await flush();
    }

    async function save(): Promise<void> {
        const form = container.querySelector('form');
        if (form === null) throw new TypeError('no settings form');
        act(() => {
            form.requestSubmit();
        });
        await flush();
    }

    it('saves a restored value after an earlier save changed it', async () => {
        await typeRest('120');
        await save();
        await typeRest('90');
        await save();

        expect(harness.patches).toEqual([
            { defaultRestSeconds: 120 },
            { defaultRestSeconds: 90 },
        ]);
    });

    function press(label: string): void {
        const button = [
            ...container.querySelectorAll<HTMLElement>('button'),
        ].find(({ textContent }) => textContent === label);
        if (button === undefined) throw new Error(`no ${label} button`);
        act(() => button.click());
    }

    function plates(): (null | string)[] {
        return [
            ...container.querySelectorAll('button[aria-label^="Remove the"]'),
        ].map(({ textContent }) => textContent);
    }

    it('offers plates and a bar that exist in pounds, and the own ones again in kilos', async () => {
        press('lb');
        await flush();
        expect(plates()).toEqual(['45', '35', '25', '10', '5', '2.5']);
        press('kg');
        await flush();
        expect(plates()).toEqual(['25', '20', '15', '10', '5', '2.5', '1.25']);
    });

    it('shows a stored bar of 45 lb as 45', () => {
        act(() => {
            root.render(
                <NavigationBlockerProvider key="pounds">
                    <LiftingSettingsForm
                        initial={
                            {
                                ...INITIAL,
                                barWeightKg: 20.411657,
                                unitWeight: 'lb',
                            } as never
                        }
                    />
                </NavigationBlockerProvider>,
            );
        });
        const label = [...container.querySelectorAll('label')].find(
            ({ textContent }) => textContent === 'Bar weight (lb)',
        );
        expect(
            container.querySelector<HTMLInputElement>(
                `#${CSS.escape(label?.htmlFor ?? '')}`,
            )?.value,
        ).toBe('45');
    });

    it('says why a plate of 0 is not added', async () => {
        press('Add plate');
        await flush();
        expect(plates()).toHaveLength(7);
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'Enter a number above 0.',
        );
    });

    it('leaves an emptied field empty and asks for a number', async () => {
        await typeRest('');
        expect(restInput().value).toBe('');
        await save();
        expect(harness.patches).toEqual([]);
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'Enter a number.',
        );
    });

    it('refreshes the streaks, which depend on the saved week start', async () => {
        await typeRest('120');
        expect(harness.refreshAnalytics).not.toHaveBeenCalled();
        await save();
        expect(harness.refreshAnalytics).toHaveBeenCalledOnce();
    });

    it('flags unsaved edits in the form footer and clears the flag once saved', async () => {
        expect(container.textContent).not.toContain('Unsaved changes');
        await typeRest('120');
        expect(container.textContent).toContain('Unsaved changes');
        await save();
        expect(container.textContent).not.toContain('Unsaved changes');
    });

    it('names every chosen unit and the week start in the server markup', () => {
        const html = renderToString(
            <NavigationBlockerProvider>
                <LiftingSettingsForm initial={INITIAL as never} />
            </NavigationBlockerProvider>,
        );
        const holder = document.createElement('div');
        holder.innerHTML = html;
        const shown = [
            ...holder.querySelectorAll('[role="radio"][aria-checked="true"]'),
        ].map((trigger) => trigger.textContent.trim());
        expect(shown).toEqual(['kg', 'cm', 'm', 'Monday']);
    });

    it('reads in Dutch on the Dutch site', () => {
        act(() => {
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['profile'],
                    <NavigationBlockerProvider>
                        <LiftingSettingsForm initial={INITIAL as never} />
                    </NavigationBlockerProvider>,
                ),
            );
        });
        for (const expected of [
            'Eenheden',
            'Schijven per kant (kg)',
            '1,25',
            'Maandag',
            'Opslaan',
        ]) {
            expect(container.textContent).toContain(expected);
        }
        expect(
            container.querySelector(
                '[aria-label="Schijf van 1,25 kg verwijderen"]',
            ),
        ).not.toBeNull();
    });
});
