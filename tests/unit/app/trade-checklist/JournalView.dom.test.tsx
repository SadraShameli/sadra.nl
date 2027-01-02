import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { typeInto } from '~tests/unit/components/formDialog';
import { lateWindows } from '~tests/unit/lateWindows';

import { JournalView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/JournalView';
import { JournalDetail, type JournalEntry } from '~/lib/trading/JournalEntry';
import { readAssessmentDetails } from '~/lib/trading/readStoredRecords';

import { assessment, journalEntry } from './assessmentFixture';
import { withTrades } from './withTrades';

const address = vi.hoisted(() => ({
    listeners: new Set<() => void>(),
    open: (_href: string) => {
        return;
    },
    query: '',
}));

const actions = vi.hoisted(() => ({
    recordAssessmentOutcome: vi.fn((_input: unknown) => Promise.resolve()),
}));

vi.mock('~/lib/trading/actions', () => actions);
vi.mock('next/navigation', async () => {
    const { useMemo, useSyncExternalStore } = await import('react');
    address.open = (href) => {
        address.query = new URL(href, 'https://sadra.nl').search;
        for (const listener of address.listeners) listener();
    };
    return {
        useRouter: () => ({ refresh: vi.fn(), replace: address.open }),
        useSearchParams: () => {
            const query = useSyncExternalStore(
                (listener) => {
                    address.listeners.add(listener);
                    return () => address.listeners.delete(listener);
                },
                () => address.query,
            );
            return useMemo(() => new URLSearchParams(query), [query]);
        },
    };
});

const NOT_ENTERED = ['Outside window', '-'];

function buttonNamed(name: string): HTMLButtonElement {
    const button = [...document.body.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === name,
    );
    if (button === undefined) throw new TypeError(`no ${name} button`);
    return button;
}

function searchField(): HTMLInputElement {
    const field = document.querySelector('input');
    if (field === null) throw new Error('no search field');
    return field;
}

function unreadable(): JournalEntry {
    return journalEntry(assessment(), {
        setupType: null,
        unreadable: [
            JournalDetail.Mental,
            JournalDetail.Notes,
            JournalDetail.Window,
        ],
        windowKey: null,
        windowLabel: null,
    });
}

describe('the journal assessments table', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        address.query = '';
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

    it('titles each assessment card with its grade and opens it with a click on its row', async () => {
        const row = assessment();
        act(() => {
            root.render(
                withTrades(
                    <JournalView
                        history={[journalEntry(row)]}
                        plans={[{ id: 'old-plan', name: 'Old plan' }]}
                        windows={[]}
                    />,
                    [row],
                ),
            );
        });
        await lateWindows();
        expect(
            container.querySelector(':scope tbody th[scope="row"]')
                ?.textContent,
        ).toBe(`${row.grade}${row.grade} trade from 10 Sep 2026, 10:00 ET`);
        expect(document.body.querySelector('[role="dialog"]')).toBeNull();
        openFirstRow();
        expect(
            document.body.querySelector(':scope [role="dialog"]')?.textContent,
        ).toContain(`${String(Math.floor(row.score))}/100`);
    });

    describe('the search in the notes', () => {
        beforeEach(async () => {
            vi.useFakeTimers();
            vi.spyOn(history, 'replaceState').mockImplementation(
                (_state, _title, href) => {
                    address.open(String(href));
                },
            );
            const rows = Array.from({ length: 12 }, (_, index) =>
                journalEntry(
                    assessment({
                        id: `row-${String(index)}`,
                        outcomeNotes: index === 0 ? 'a late entry' : 'calm',
                    }),
                ),
            );
            act(() => {
                root.render(
                    withTrades(
                        <JournalView history={rows} plans={[]} windows={[]} />,
                    ),
                );
            });
            await lateWindows();
        });

        afterEach(() => {
            vi.useRealTimers();
            vi.restoreAllMocks();
        });

        it('keeps the space between two words and finds the note', () => {
            for (const text of ['late', 'late ', 'late entry']) {
                typeInto(searchField(), text);
                expect(searchField().value).toBe(text);
                act(() => {
                    vi.advanceTimersByTime(1000);
                });
                expect(searchField().value).toBe(text);
            }
            expect(address.query).toBe('?q=late+entry');
            expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(
                1,
            );
        });

        it('finds a note while the space after a word is typed', () => {
            typeInto(searchField(), 'entry ');
            expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(
                1,
            );
        });

        it('follows a link to the journal without a search', () => {
            typeInto(searchField(), 'late');
            act(() => {
                vi.advanceTimersByTime(1000);
            });
            act(() => address.open('?date=2026-09-10'));
            expect(searchField().value).toBe('');
        });
    });

    function openFirstRow(): void {
        act(() => {
            container.querySelector<HTMLElement>(':scope tbody td')?.click();
        });
    }

    async function cellTexts(row: JournalEntry): Promise<string[]> {
        const { planSnapshot, recommendation } = assessment();
        const details = readAssessmentDetails({
            answers: {},
            executionDeviations: null,
            planSnapshot,
            result: {},
        });
        act(() => {
            root.render(
                withTrades(
                    <JournalView history={[row]} plans={[]} windows={[]} />,
                    [{ ...details, id: row.id, recommendation }],
                ),
            );
        });
        await lateWindows();
        return [...container.querySelectorAll(':scope tbody td')].map(
            (cell) =>
                cell.querySelector(
                    ':scope [data-slot="missing-value"] > [aria-hidden]',
                )?.textContent ?? cell.textContent,
        );
    }

    it('says that stored details could not be read instead of that none were entered', async () => {
        const texts = await cellTexts(unreadable());
        expect(
            texts.filter((text) => text.includes('Could not be read')),
        ).toHaveLength(2);
        for (const text of NOT_ENTERED) expect(texts).not.toContain(text);
    });

    it('does not call a trade outside every window when only the windows of its plan are unreadable', async () => {
        const texts = await cellTexts(
            journalEntry(assessment(), {
                unreadable: [JournalDetail.Window],
                windowLabel: null,
            }),
        );
        expect(texts).not.toContain('Outside window');
    });

    it('keeps the plain texts for a readable assessment without a window, flags or notes', async () => {
        const row = assessment();
        const context = { ...row.answers.context, windowId: null };
        expect(
            await cellTexts(
                journalEntry(
                    assessment({ answers: { ...row.answers, context } }),
                ),
            ),
        ).toEqual(expect.arrayContaining(NOT_ENTERED));
    });

    it('records the outcome of an assessment with unreadable details', async () => {
        const row = unreadable();
        await cellTexts(row);
        openFirstRow();
        act(() => buttonNamed('Record result').click());
        act(() => buttonNamed('Win').click());
        await act(async () => {
            buttonNamed('Save').click();
            await vi.waitFor(() =>
                expect(actions.recordAssessmentOutcome).toHaveBeenCalled(),
            );
        });
        expect(actions.recordAssessmentOutcome).toHaveBeenCalledWith(
            expect.objectContaining({ id: row.id, outcome: 'win' }),
            undefined,
        );
    });

    it('swaps the filters and table for a call to run the checklist before any assessment exists', async () => {
        act(() => {
            root.render(
                withTrades(
                    <JournalView history={[]} plans={[]} windows={[]} />,
                ),
            );
        });
        await lateWindows();
        const links = [...container.querySelectorAll('a')].map((link) => [
            link.textContent,
            link.getAttribute('href'),
        ]);
        expect(links).toEqual([
            ['Start checklist', '/profile/trade-checklist'],
        ]);
        expect(container.querySelector('table')).toBeNull();
        expect(container.querySelector('input')).toBeNull();
    });

    async function render(
        plans: { id: string; name: string }[],
    ): Promise<void> {
        const history = Array.from({ length: 12 }, (_, index) =>
            journalEntry(
                assessment({
                    createdAt: new Date(Date.UTC(2026, 8, index + 1, 14)),
                    id: `row-${String(index)}`,
                }),
            ),
        );
        act(() => {
            root.render(
                withTrades(
                    <JournalView
                        history={history}
                        plans={plans}
                        windows={[]}
                    />,
                ),
            );
        });
        await lateWindows();
    }

    it('shows the day chosen in the calendar in the date button, where it can be cleared', async () => {
        address.query = 'date=2026-09-03';
        await render([]);
        expect(
            container.querySelector('button[aria-label="Date: 3 Sep 2026"]')
                ?.textContent,
        ).toBe('3 Sep 2026');
        expect(buttonNamed('Clear filters')).toBeDefined();
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(1);
        expect(container.textContent).toContain('1 of 12 trades');
    });

    it('counts the assessments above the table only while they are filtered', async () => {
        await render([]);
        expect(container.textContent).not.toContain('of 12 trades');
    });

    it('offers the plan filter only with more than one plan', async () => {
        const one = { id: 'one', name: 'One' };
        await render([one]);
        expect(container.textContent).not.toContain('All plans');
        await render([one, { id: 'two', name: 'Two' }]);
        expect(container.textContent).toContain('All plans');
    });
});
