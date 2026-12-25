import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import { withMessages } from '../../../stubs/withMessages';

const PROGRAM_ID = '00000000-0000-4000-8000-000000000001';
const ENROLLMENT = {
    currentDay: 2,
    currentWeek: 2,
    id: '00000000-0000-4000-8000-000000000002',
    oneRepMaxes: { 'barbell-bench-press': 100 },
    programId: PROGRAM_ID,
    startDate: '2026-05-01',
    status: 'active',
};

const harness = vi.hoisted(() => ({
    enrolled: [] as unknown[],
    enrollments: [] as unknown[],
    saved: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const recorded = (sink: unknown[]) => ({
        mutation: () => ({
            isPending: false,
            mutate: (input: unknown) => {
                sink.push(input);
            },
        }),
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    advance: recorded([]),
                    cloneToCustom: recorded([]),
                    deleteCustom: recorded([]),
                    enroll: recorded(harness.enrolled),
                    listMine: {
                        query: () => ({
                            data: {
                                enrollments: harness.enrollments,
                                owned: [],
                            },
                        }),
                    },
                    unenroll: recorded([]),
                    updateEnrollment: recorded(harness.saved),
                },
                settings: {
                    get: { query: () => ({ data: { unitWeight: 'kg' } }) },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { ProgramDetail } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramDetail');

const PROGRAM = {
    category: 'strength',
    daysPerWeek: 2,
    description: null,
    id: PROGRAM_ID,
    isOfficial: true,
    lengthWeeks: 2,
    name: 'Bench twice',
    schedule: {
        weeks: [65, 70].map((percent) => ({
            days: ['Heavy', 'Volume'].map((name) => ({
                blocks: [
                    {
                        exerciseSlug: 'barbell-bench-press',
                        kind: 'straight',
                        pct1rm: percent,
                        reps: 5,
                        sets: 1,
                    },
                    {
                        exerciseSlug: 'barbell-bench-press',
                        kind: 'amrap',
                        pct1rm: percent + 10,
                    },
                ],
                name,
            })),
        })),
    },
    slug: 'bench-twice',
} as unknown as Parameters<typeof ProgramDetail>[0]['program'];

const NAMES = { 'barbell-bench-press': 'Barbell Bench Press' };

async function typeIn(field: HTMLInputElement, value: string): Promise<void> {
    await act(async () => {
        Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
        )?.set?.call(field, value);
        field.dispatchEvent(new Event('input', { bubbles: true }));
        await Promise.resolve();
    });
}

describe('the page of a program', () => {
    let container: HTMLDivElement;
    let root: Root;

    function button(label: string): HTMLButtonElement {
        const found = [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent.trim() === label,
        );
        if (found === undefined) throw new Error(`no ${label} button`);
        return found;
    }

    function maxField(): HTMLInputElement {
        const field = container.querySelector('input');
        if (field === null) throw new Error('no 1RM field');
        return field;
    }

    async function press(label: string) {
        await act(async () => {
            button(label).click();
            await Promise.resolve();
        });
    }

    function render() {
        act(() =>
            root.render(
                <ProgramDetail exerciseNames={NAMES} program={PROGRAM} />,
            ),
        );
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubEnv('TZ', 'Europe/Amsterdam');
        vi.setSystemTime(new Date(2026, 4, 31, 0, 30));
        Element.prototype.scrollTo = vi.fn<() => void>();
        harness.enrolled.length = 0;
        harness.enrollments = [];
        harness.saved.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('starts the program today, also shortly after midnight, with an empty 1RM left out', async () => {
        render();
        await press('Enroll');
        await vi.waitFor(() =>
            expect(harness.enrolled).toEqual([
                {
                    oneRepMaxes: {},
                    programId: PROGRAM_ID,
                    startDate: '2026-05-31',
                },
            ]),
        );
    });

    it('works out the weights from the 1RM and keeps every typed decimal', async () => {
        render();
        await typeIn(maxField(), '82.55');
        expect(maxField().value).toBe('82.55');
        expect(container.textContent).toContain('52.5 kg (65%)');
        expect(container.textContent).toContain('62.5 kg (75%)');
    });

    it('opens on the week the user is in and saves a changed 1RM', async () => {
        harness.enrollments = [ENROLLMENT];
        render();
        expect(maxField().value).toBe('100');
        expect(
            container.querySelector('[role="tab"][data-state="active"]')
                ?.textContent,
        ).toContain('Week 2');
        expect(container.textContent).toContain(
            'You are in week 2, day 2. 3 of 4 days done.',
        );
        expect(button('Save').disabled).toBe(true);
        await typeIn(maxField(), '102.5');
        await press('Save');
        await vi.waitFor(() =>
            expect(harness.saved).toEqual([
                {
                    id: ENROLLMENT.id,
                    oneRepMaxes: { 'barbell-bench-press': 102.5 },
                },
            ]),
        );
    });

    it('reads and shows a decimal comma in Dutch', async () => {
        harness.enrollments = [
            { ...ENROLLMENT, oneRepMaxes: { 'barbell-bench-press': 80.5 } },
        ];
        act(() =>
            root.render(
                withMessages(
                    Locale.Dutch,
                    <ProgramDetail exerciseNames={NAMES} program={PROGRAM} />,
                ),
            ),
        );
        expect(maxField().value).toBe('80,5');
        await typeIn(maxField(), '82,5');
        await press('Opslaan');
        await vi.waitFor(() =>
            expect(harness.saved).toEqual([
                {
                    id: ENROLLMENT.id,
                    oneRepMaxes: { 'barbell-bench-press': 82.5 },
                },
            ]),
        );
    });

    it('names a lift once with all its sets', () => {
        render();
        const day = container.querySelector(':scope [role="tabpanel"] li');
        expect(day?.textContent.match(/Barbell Bench Press/gu)).toHaveLength(1);
        expect(day?.textContent).toContain('1 × 5');
        expect(day?.textContent).toContain('As many reps as possible');
    });

    it('keeps a refused 1RM out of the schedule', async () => {
        render();
        await typeIn(maxField(), '99999');
        expect(container.textContent).toContain('65% of 1RM');
        expect(container.textContent).not.toContain('kg (65%)');
    });

    it('marks a wrong 1RM with its own message', async () => {
        render();
        await typeIn(maxField(), '-5');
        await press('Enroll');
        await vi.waitFor(() =>
            expect(container.querySelector('[role="alert"]')).not.toBeNull(),
        );
        expect(harness.enrolled).toEqual([]);
    });
});
