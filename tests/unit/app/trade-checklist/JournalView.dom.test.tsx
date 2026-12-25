import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StoredAssessment } from '~/lib/trading/storedAssessment';

import { JournalView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/JournalView';

import { typeInto } from '../../components/formDialog';
import { assessment } from './assessmentFixture';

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

function unreadable(): StoredAssessment {
    const row = assessment();
    return {
        ...row,
        answers: {
            bias: null,
            context: null,
            dol: null,
            entry: null,
            finals: null,
            mental: null,
            rr: null,
            sl: null,
            state: null,
        },
        hasUnreadableDetails: true,
        planSnapshot: { windows: [] },
    };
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

    it('titles each assessment card with its grade and opens it with a click on its row', () => {
        const row = assessment();
        act(() => {
            root.render(
                <JournalView
                    history={[row]}
                    plans={[{ id: 'old-plan', name: 'Old plan' }]}
                />,
            );
        });
        expect(
            container.querySelector(':scope tbody th[scope="row"]')
                ?.textContent,
        ).toBe(`${row.grade}${row.grade} trade from 10 Sep 2026, 10:00 ET`);
        expect(document.body.querySelector('[role="dialog"]')).toBeNull();
        openFirstRow();
        expect(
            document.body.querySelector(':scope [role="dialog"]')?.textContent,
        ).toContain(`${String(Math.round(row.score))}/100`);
    });

    describe('the search in the notes', () => {
        beforeEach(() => {
            vi.useFakeTimers();
            vi.spyOn(history, 'replaceState').mockImplementation(
                (_state, _title, href) => {
                    address.open(String(href));
                },
            );
            const rows = Array.from({ length: 12 }, (_, index) =>
                assessment({
                    id: `row-${String(index)}`,
                    outcomeNotes: index === 0 ? 'a late entry' : 'calm',
                }),
            );
            act(() => {
                root.render(<JournalView history={rows} plans={[]} />);
            });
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

    function cellTexts(row: StoredAssessment): string[] {
        act(() => {
            root.render(<JournalView history={[row]} plans={[]} />);
        });
        return [...container.querySelectorAll(':scope tbody td')].map(
            (cell) =>
                cell.querySelector(
                    ':scope [data-slot="missing-value"] > [aria-hidden]',
                )?.textContent ?? cell.textContent,
        );
    }

    it('says that stored details could not be read instead of that none were entered', () => {
        const texts = cellTexts(unreadable());
        expect(
            texts.filter((text) => text.includes('Could not be read')),
        ).toHaveLength(2);
        for (const text of NOT_ENTERED) expect(texts).not.toContain(text);
    });

    it('does not call a trade outside every window when only the windows of its plan are unreadable', () => {
        const row = unreadable();
        const { context } = assessment().answers;
        const texts = cellTexts({
            ...row,
            answers: { ...row.answers, context },
        } as StoredAssessment);
        expect(texts).not.toContain('Outside window');
    });

    it('keeps the plain texts for a readable assessment without a window, flags or notes', () => {
        const row = assessment();
        const context = { ...row.answers.context, windowId: null };
        expect(
            cellTexts(assessment({ answers: { ...row.answers, context } })),
        ).toEqual(expect.arrayContaining(NOT_ENTERED));
    });

    it('records the outcome of an assessment with unreadable details', async () => {
        const row = unreadable();
        cellTexts(row);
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
        );
    });

    it('swaps the filters and table for a call to run the checklist before any assessment exists', () => {
        act(() => {
            root.render(<JournalView history={[]} plans={[]} />);
        });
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

    function render(plans: { id: string; name: string }[]): void {
        const history = Array.from({ length: 12 }, (_, index) =>
            assessment({
                createdAt: new Date(Date.UTC(2026, 8, index + 1, 14)),
                id: `row-${String(index)}`,
            }),
        );
        act(() => {
            root.render(<JournalView history={history} plans={plans} />);
        });
    }

    it('shows the day chosen in the calendar in the date button, where it can be cleared', () => {
        address.query = 'date=2026-09-03';
        render([]);
        expect(
            container.querySelector('button[aria-label="Date"]')?.textContent,
        ).toBe('3 Sep 2026');
        expect(buttonNamed('Clear filters')).toBeDefined();
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(1);
        expect(container.textContent).toContain('1 of 12 trades');
    });

    it('counts the assessments above the table only while they are filtered', () => {
        render([]);
        expect(container.textContent).not.toContain('of 12 trades');
    });

    it('offers the plan filter only with more than one plan', () => {
        const one = { id: 'one', name: 'One' };
        render([one]);
        expect(container.textContent).not.toContain('All plans');
        render([one, { id: 'two', name: 'Two' }]);
        expect(container.textContent).toContain('All plans');
    });
});
