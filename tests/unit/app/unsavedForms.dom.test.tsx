import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RouteSubnavLayout } from '~/app/[locale]/(app)/_components/RouteSubnav';
import { ContactCard } from '~/app/[locale]/(app)/contact/ContactCard';
import { CvEditor } from '~/app/[locale]/(app)/resume/_components/cvEditor/CvEditor';
import { PrepChecklist } from '~/app/[locale]/(app)/trade-checklist/_components/prep/PrepChecklist';
import { WizardStepper } from '~/app/[locale]/(app)/trade-checklist/_components/WizardStepper';
import { AccountDetailsForm } from '~/app/[locale]/(dashboard)/profile/_components/AccountDetailsForm';
import { LiftingSettingsForm } from '~/app/[locale]/(dashboard)/profile/_components/LiftingSettingsForm';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { defaultCvSections } from '~/lib/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';

import { typeInto } from '../components/formDialog';

const actions = vi.hoisted(() => ({
    savePrep: vi.fn(() => Promise.resolve()),
}));

vi.mock('framer-motion', async () => {
    const { motionStub } = await import('./motionStub');
    return motionStub;
});
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    unstable_rethrow: vi.fn(),
    usePathname: () => '/section',
    useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/link', () => ({
    default: ({
        children,
        onNavigate,
    }: {
        children: ReactNode;
        onNavigate?: (event: { preventDefault: () => void }) => void;
    }) => (
        <button
            onClick={() => onNavigate?.({ preventDefault: vi.fn() })}
            type="button"
        >
            {children}
        </button>
    ),
    useLinkStatus: () => ({ pending: false }),
}));
vi.mock('~/lib/auth/client', () => ({ authClient: {} }));
vi.mock('~/lib/trading/actions', () => actions);
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../stubs/trpcDouble');
    const idle = {
        mutation: () => ({ error: null, isPending: false, mutate: vi.fn() }),
    };
    return trpcDoubleReact({
        procedures: {
            contact: { send: idle },
            lifting: { settings: { update: idle } },
            queryClient: () => ({}),
            resume: { cvs: { create: idle, update: idle } },
        },
    });
});

const AT = new Date('2026-10-01T00:00:00Z');
const NO_CHECKS = {
    accountRiskReset: false,
    economicEventsChecked: false,
    htfBiasConfirmed: false,
    journalReviewed: false,
    keyLevelsMarked: false,
    mentalCheckIn: false,
    setupPlanWritten: false,
};
const PREP = (
    <PrepChecklist
        date="2026-10-01"
        existing={null}
        initialChecks={NO_CHECKS}
        initialNotes=""
        isToday
        planId={null}
    />
);

const FORMS: readonly {
    readonly change: (container: HTMLElement) => void;
    readonly form: ReactNode;
    readonly name: string;
}[] = [
    {
        change: typeFirst('input'),
        form: (
            <CvEditor
                cvId="cv"
                initial={{
                    document: {
                        headline: 'Developer',
                        sections: defaultCvSections(Locale.English),
                        summary: plainRichTextDocument('Builds tools.'),
                    },
                    locale: Locale.English,
                    title: 'General',
                }}
                languageOptions={[]}
            />
        ),
        name: 'CV',
    },
    {
        change: typeFirst('input'),
        form: <ContactCard />,
        name: 'contact',
    },
    {
        change: typeFirst('textarea'),
        form: PREP,
        name: 'prep',
    },
    {
        change: (container) => {
            act(() => {
                container
                    .querySelector<HTMLElement>(
                        ':scope [role="switch"], :scope [role="checkbox"]',
                    )
                    ?.click();
            });
        },
        form: (
            <WizardStepper
                onSubmit={vi.fn()}
                plan={{
                    config: DEFAULT_PLAN,
                    createdAt: AT,
                    id: 'plan',
                    isActive: true,
                    name: 'Plan',
                    sortOrder: 0,
                    updatedAt: AT,
                    userId: 'trader',
                }}
            />
        ),
        name: 'assessment',
    },
    {
        change: typeFirst('input'),
        form: (
            <AccountDetailsForm
                currentName="Sadra"
                email="owner@x.test"
                hasPassword
            />
        ),
        name: 'account',
    },
    {
        change: typeFirst('input[type="number"], input[inputmode]'),
        form: (
            <LiftingSettingsForm
                initial={
                    {
                        availablePlatesKg: [20],
                        barWeightKg: 20,
                        defaultRestSeconds: 90,
                        unitDistance: 'm',
                        unitLength: 'cm',
                        unitWeight: 'kg',
                        weekStart: 'mon',
                    } as never
                }
            />
        ),
        name: 'lifting settings',
    },
];

function isUnloadHeld(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    dispatchEvent(event);
    return event.defaultPrevented;
}

function typeFirst(selector: string) {
    return (container: HTMLElement) => {
        const field = container.querySelector<HTMLElement>(selector);
        if (field === null) throw new Error(`no ${selector}`);
        typeInto(field, '45');
    };
}

describe('leaving a form with unsaved changes', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(form: ReactNode) {
        act(() => {
            root.render(
                <NavigationBlockerProvider>
                    <RouteSubnavLayout
                        items={[
                            { href: '/elsewhere', labelKey: 'accounts.edge' },
                        ]}
                    >
                        <div id="form">{form}</div>
                    </RouteSubnavLayout>
                </NavigationBlockerProvider>,
            );
        });
        const holder = container.querySelector<HTMLElement>('#form');
        if (holder === null) throw new Error('no form');
        return holder;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it.each(FORMS)('is held for the $name form', ({ change, form }) => {
        const holder = render(form);
        expect(isUnloadHeld()).toBe(false);
        change(holder);
        expect(isUnloadHeld()).toBe(true);
    });

    it('asks first when a section link is clicked', () => {
        typeFirst('textarea')(render(PREP));
        act(() => {
            container.querySelector<HTMLElement>(':scope nav button')?.click();
        });
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Leave without saving?');
    });

    it('is free again once the prep was saved', async () => {
        const holder = render(PREP);
        typeFirst('textarea')(holder);
        await act(async () => {
            holder
                .querySelector('form')
                ?.dispatchEvent(
                    new Event('submit', { bubbles: true, cancelable: true }),
                );
            await vi.waitFor(() => {
                expect(actions.savePrep).toHaveBeenCalledOnce();
            });
        });
        expect(isUnloadHeld()).toBe(false);
    });
});
