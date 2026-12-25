import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AccountListBoards } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import type * as UseAccountValuesModule from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';
import type { AccountValues } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues';

import {
    AccountStage,
    AccountStateUnavailableKind,
    AccountStatus,
    AccountTracking,
    CushionRatioBasis,
    PayoutReadinessRowKind,
    usdCents,
} from '~/lib/prop-accounts';
import { ALL_FIRMS, PayoutGate, serializePlanId } from '~/lib/prop-calculator';
import {
    LiveTriggerCoverage,
    PayoutBlockReasonKind,
    PayoutWaitBasis,
    ReconstructionErrorReason,
} from '~/lib/prop-calculator/advisor';
import { routes } from '~/lib/site/routes';

import { typeInto } from '../../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../../components/rowActionsMenu';
import { withInfoTexts } from '../infoPopover';
import { ariaLabelledSelect } from '../labelledControl';
import { clickColumnHeader } from '../tableSorting';
import { AccountsTable } from './AccountsTableWithData';
import { warningNotes } from './warningNotes';

interface FakeQuery {
    data: unknown;
    error: Error | null;
    isError: boolean;
    isPending: boolean;
}

const ALPHA_ID = '0b6f3c1e-1d2a-4c3b-9e8f-7a6b5c4d3e2f';
const BRAVO_ID = '5b0c3f7e-8a51-4c4e-9f0a-3d0f1c2b4a61';

const harness = vi.hoisted(() => {
    const emptyValues: AccountValues = {
        boards: null,
        columns: new Map(),
        notice: null,
    };
    const queries = new Map<string, FakeQuery>();
    const mutates = new Map<string, ReturnType<typeof vi.fn>>();
    const pending: FakeQuery = {
        data: undefined,
        error: null,
        isError: false,
        isPending: true,
    };
    function mutateOf(name: string) {
        const existing = mutates.get(name);
        if (existing !== undefined) return existing;
        const created = vi.fn();
        mutates.set(name, created);
        return created;
    }
    return {
        mutateOf,
        mutates,
        mutation: (name: string) => ({
            mutation: () => ({ isPending: false, mutate: mutateOf(name) }),
        }),
        queries,
        query: (name: string) => ({
            query: () => queries.get(name) ?? pending,
        }),
        values: emptyValues,
    };
});

vi.mock('next/navigation', () => ({
    usePathname: () => '/profile/prop-calculator/accounts',
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/useAccountValues',
    async (importOriginal) => ({
        ...(await importOriginal<typeof UseAccountValuesModule>()),
        useAccountValuesWithEngine: () => ({ values: harness.values }),
    }),
);

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                account: {
                    archive: harness.mutation('account.archive'),
                    list: harness.query('account.list'),
                    remove: harness.mutation('account.remove'),
                    unarchive: harness.mutation('account.unarchive'),
                },
                copyGroup: { list: harness.query('copyGroup.list') },
                externalFirm: { list: harness.query('externalFirm.list') },
                snapshot: {
                    latestTwoForAll: harness.query('snapshot.latestTwoForAll'),
                },
            },
            queryClient: () => ({
                propAccounts: {
                    account: {
                        get: { cancel: vi.fn() },
                        invalidate: vi.fn(),
                    },
                    invalidate: vi.fn(),
                },
            }),
        },
    });
});

const PLAN = ALL_FIRMS.flatMap((firm) => firm.plans)[0];

function account(id: string, label: string, planSerial?: string) {
    if (PLAN === undefined) throw new Error('no plan');
    return {
        accountSize: PLAN.id.accountSize,
        archivedAt: null,
        copyGroupId: null,
        externalFirmId: null,
        firmId: PLAN.id.firm,
        fundedOn: null,
        id,
        label,
        notes: null,
        optIns: {},
        planLabel: null,
        planSerial: planSerial ?? serializePlanId(PLAN.id),
        purchasedOn: '2026-09-01',
        readIssues: [],
        replacesAccountId: null,
        stage: PLAN.isInstantFunded ? AccountStage.Funded : AccountStage.Eval,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.Modeled,
        userId: 'user-a',
    };
}

function answer(data: unknown): FakeQuery {
    return { data, error: null, isError: false, isPending: false };
}

function archivedToggle(scope: ParentNode): HTMLButtonElement {
    const toggle = [
        ...scope.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'),
    ].find(
        (candidate) =>
            candidate.textContent.trim() === 'Show archived accounts',
    );
    if (toggle === undefined) throw new Error('no show archived toggle');
    return toggle;
}

function cushionRow(accountId: string, cushion: number) {
    return {
        accountId,
        asOf: '2026-09-24',
        cushionCents: usdCents(cushion * 100),
        floorCents: usdCents(5_000_000),
        pendingPayouts: 0,
        rank: 1,
        ratio: {
            basis: CushionRatioBasis.Funded,
            basisAmount: 250,
            cushion,
            floor: 50_000,
            ratio: cushion / 250,
        },
    };
}

function ledgerAccount(id: string, label: string, externalFirmId: string) {
    return {
        accountSize: 150_000,
        archivedAt: null,
        copyGroupId: null,
        externalFirmId,
        firmId: null,
        fundedOn: null,
        id,
        label,
        notes: null,
        optIns: {},
        planLabel: 'Hola 150K',
        planSerial: null,
        purchasedOn: '2026-09-01',
        readIssues: [],
        replacesAccountId: null,
        stage: AccountStage.Funded,
        status: AccountStatus.Active,
        tags: [],
        tracking: AccountTracking.LedgerOnly,
        userId: 'user-a',
    };
}

function offeredOptionTexts(): readonly string[] {
    return [...document.querySelectorAll<HTMLElement>('[role="option"]')].map(
        (option) => option.textContent.trim(),
    );
}

async function openListbox(trigger: HTMLElement) {
    await act(async () => {
        trigger.focus();
        trigger.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
}

function otherAccounts() {
    return Array.from({ length: 8 }, (_, index) =>
        account(
            `00000000-0000-4000-8000-00000000000${String(index)}`,
            `Other ${String(index)}`,
        ),
    );
}

async function pickOption(trigger: HTMLElement, optionText: string) {
    await openListbox(trigger);
    const option = [
        ...document.querySelectorAll<HTMLElement>('[role="option"]'),
    ].find((candidate) => candidate.textContent.trim() === optionText);
    if (option === undefined) throw new Error(`no option ${optionText}`);
    await act(async () => {
        option.focus();
        option.dispatchEvent(
            new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
        );
    });
}

function resetButton(scope: ParentNode): HTMLButtonElement | undefined {
    return [...scope.querySelectorAll('button')].find(
        (candidate) => candidate.textContent.trim() === 'Clear filters',
    );
}

const byText = (left: string, right: string) => left.localeCompare(right);

function rowLabelsOf(scope: ParentNode): readonly string[] {
    return rowsOf(scope).map(
        (row) => row.querySelector('a')?.textContent.trim() ?? '',
    );
}

function rowOf(scope: ParentNode, label: string): HTMLTableRowElement {
    const row = rowsOf(scope).find(
        (candidate) => candidate.querySelector('a')?.textContent === label,
    );
    if (row === undefined) throw new Error(`no row for ${label}`);
    return row;
}

function rowsOf(scope: ParentNode): readonly HTMLTableRowElement[] {
    return [...scope.querySelectorAll<HTMLTableRowElement>(':scope tbody tr')];
}

function snapshotOf(accountId: string, balance: number) {
    return {
        accountId,
        asOf: '2026-09-24',
        balanceCents: balance,
        createdAt: new Date('2026-09-24T12:00:00Z'),
        dashboardFloorCents: 5_000_000,
        id: `snapshot-${accountId}`,
    };
}

function taggedAccount(id: string, label: string, tags: readonly string[]) {
    return { ...account(id, label), tags };
}

function typeSearch(scope: ParentNode, text: string) {
    const search = scope.querySelector<HTMLInputElement>(
        'input[type="search"]',
    );
    if (search === null) throw new Error('no search box');
    typeInto(search, text);
}

describe('AccountsTable', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render() {
        act(() => {
            root.render(<AccountsTable />);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.queries.clear();
        harness.mutates.clear();
        harness.values = { boards: null, columns: new Map(), notice: null };
        harness.queries.set('copyGroup.list', answer([]));
        harness.queries.set('snapshot.latestTwoForAll', answer([]));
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

    it('links each account label to its detail page', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha'), account(BRAVO_ID, 'Bravo')]),
        );
        render();
        for (const [id, label] of [
            [ALPHA_ID, 'Alpha'],
            [BRAVO_ID, 'Bravo'],
        ] as const) {
            const link = container.querySelector<HTMLAnchorElement>(
                `a[href="${CSS.escape(routes.propCalculator.accounts.detail(id))}"]`,
            );
            expect(link?.textContent).toBe(label);
        }
    });

    it('explains a missing cushion with the reason the cushion board gives, not a missing dashboard floor', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set(
            'snapshot.latestTwoForAll',
            answer([snapshotOf(ALPHA_ID, 5_200_000)]),
        );
        harness.values = {
            boards: {
                cushion: {
                    rows: [],
                    unavailable: [
                        {
                            accountId: ALPHA_ID,
                            reason: {
                                kind: AccountStateUnavailableKind.ReconstructionError,
                                reason: ReconstructionErrorReason.EodPeakRequired,
                            },
                        },
                    ],
                },
                readiness: { notApplicable: [], rows: [] },
            },
            columns: new Map(),
            notice: null,
        };
        render();
        const alpha = withInfoTexts(rowOf(container, 'Alpha'));
        expect(alpha).toContain(
            'The highest balance at the end of a day is missing.',
        );
        expect(alpha).not.toContain(
            'Enter the drawdown limit that your firm shows to see the cushion.',
        );
    });

    describe('the row actions menu', () => {
        it('opens and edits the account through links, then offers archive and delete', () => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            render();
            openRowActions('Alpha');
            expect(rowActionLabels()).toEqual([
                'Open',
                'Edit',
                'Archive',
                'Delete',
            ]);
            expect(rowActionItem('Open').getAttribute('href')).toBe(
                routes.propCalculator.accounts.detail(ALPHA_ID),
            );
            expect(rowActionItem('Edit').getAttribute('href')).toBe(
                routes.propCalculator.accounts.edit(ALPHA_ID),
            );
            expect(rowActionItem('Edit').getAttribute('aria-disabled')).toBe(
                null,
            );
        });

        it('disables Edit for a read-only account and still offers Open', () => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha', 'no-such-plan')]),
            );
            render();
            openRowActions('Alpha');
            expect(rowActionItem('Edit').getAttribute('aria-disabled')).toBe(
                'true',
            );
            expect(rowActionItem('Open').getAttribute('aria-disabled')).toBe(
                null,
            );
        });

        it('archives an account only after it is confirmed', () => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            render();
            chooseRowAction('Alpha', 'Archive');
            expect(harness.mutateOf('account.archive')).not.toHaveBeenCalled();
            expect(
                document.querySelector('[role="alertdialog"]')?.textContent,
            ).toContain('Archive “Alpha”?');
            confirmRowAction('Archive');
            expect(harness.mutateOf('account.archive')).toHaveBeenCalledWith(
                { id: ALPHA_ID },
                expect.any(Object),
            );
        });

        it('restores an archived account at once', () => {
            harness.queries.set(
                'account.list',
                answer([
                    {
                        ...account(ALPHA_ID, 'Alpha'),
                        archivedAt: new Date('2026-09-10T00:00:00Z'),
                    },
                ]),
            );
            render();
            act(() => {
                archivedToggle(container).click();
            });
            openRowActions('Alpha');
            expect(rowActionLabels()).toEqual([
                'Open',
                'Edit',
                'Restore',
                'Delete',
            ]);
            act(() => {
                rowActionItem('Restore').click();
            });
            expect(document.querySelector('[role="alertdialog"]')).toBeNull();
            expect(harness.mutateOf('account.unarchive')).toHaveBeenCalledWith(
                { id: ALPHA_ID },
                expect.any(Object),
            );
        });

        it('deletes an account only after it is confirmed', () => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            render();
            chooseRowAction('Alpha', 'Delete');
            expect(harness.mutateOf('account.remove')).not.toHaveBeenCalled();
            expect(
                document.querySelector('[role="alertdialog"]')?.textContent,
            ).toContain('Delete “Alpha”?');
            confirmRowAction('Delete');
            expect(harness.mutateOf('account.remove')).toHaveBeenCalledWith(
                { id: ALPHA_ID },
                expect.any(Object),
            );
        });
    });

    it('keeps the read-only marker on the row without repeating the overview unresolvable plan alert as a banner', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', 'no-such-plan')]),
        );
        render();
        expect(container.textContent).toContain('. View only.');
        expect(container.textContent).not.toContain('View only: Alpha');
        expect(container.querySelectorAll('[role="alert"]')).toHaveLength(0);
    });

    it('starts the read-only note on its own line with its info button beside the sentence, not inside it', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha', 'no-such-plan')]),
        );
        render();
        const [note] = warningNotes(container);
        if (note === undefined) throw new Error('no read-only note');
        expect(note.textContent).toContain('. View only.');
        expect(note.querySelector('button')).toBeNull();
        const line = note.parentElement;
        expect(line?.tagName).toBe('DIV');
        expect(
            line?.querySelector(
                ':scope > button[aria-label="About View only: Alpha"]',
            ),
        ).not.toBeNull();
    });

    it('keeps the table and shows the error beside it when a refetch of the accounts fails', () => {
        harness.queries.set('account.list', {
            data: [account(ALPHA_ID, 'Alpha')],
            error: new Error('Failed to fetch'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.querySelector('table')).not.toBeNull();
        expect(container.textContent).toContain('Alpha');
        expect(container.textContent).toContain(
            'Your accounts could not be refreshed',
        );
        expect(container.textContent).toContain(
            'Failed to fetch. You see the last accounts that loaded.',
        );
    });

    it('ends the firm list failure with a full stop before saying how accounts at your own firms show', () => {
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        harness.queries.set('externalFirm.list', {
            data: undefined,
            error: new Error('UNAUTHORIZED'),
            isError: true,
            isPending: false,
        });
        render();
        const alert = [...container.querySelectorAll('[role="alert"]')].find(
            (candidate) =>
                candidate.textContent.includes(
                    'Your firms could not be loaded',
                ),
        );
        expect(
            alert?.querySelector('[data-slot="alert-description"]')
                ?.textContent,
        ).toBe(
            'UNAUTHORIZED. Until your own firms are loaded, they show as “Other firm”.',
        );
    });

    it.each([
        [
            'snapshot.latestTwoForAll',
            'The balances could not be refreshed',
            'Your balances could not be loaded',
        ],
        [
            'externalFirm.list',
            'The firm list could not be refreshed',
            'Your firms could not be loaded',
        ],
        [
            'copyGroup.list',
            'The copy groups could not be refreshed',
            'Your copy groups could not be loaded',
        ],
    ])(
        'tells a failed refresh of %s from a failed load',
        (name, stale, missing) => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            harness.queries.set(name, {
                ...answer([]),
                error: new Error('down'),
                isError: true,
            });
            render();
            expect(container.textContent).toContain(stale);
            expect(container.textContent).not.toContain(missing);
            harness.queries.set(name, {
                data: undefined,
                error: new Error('down'),
                isError: true,
                isPending: false,
            });
            render();
            expect(container.textContent).toContain(missing);
            expect(container.textContent).not.toContain(stale);
        },
    );

    it('shows only the error when the accounts never loaded', () => {
        harness.queries.set('account.list', {
            data: undefined,
            error: new Error('Failed to fetch'),
            isError: true,
            isPending: false,
        });
        render();
        expect(container.querySelector('table')).toBeNull();
        expect(container.querySelector('h2')?.textContent).toBe(
            'The accounts could not be loaded',
        );
    });

    it('offers each firm you added in the firm filter', async () => {
        const externalFirmId = '5d1e2f3a-4b5c-4d6e-8f70-81a2b3c4d5e6';
        harness.queries.set(
            'externalFirm.list',
            answer([{ id: externalFirmId, name: 'Hola Prime' }]),
        );
        harness.queries.set(
            'account.list',
            answer([account(ALPHA_ID, 'Alpha')]),
        );
        render();
        const trigger = ariaLabelledSelect(container, 'Firm');
        await openListbox(trigger);
        expect(offeredOptionTexts()).toContain('Hola Prime');
    });

    it('filters ledger-only accounts at a firm you added the same as a listed firm', async () => {
        const externalFirmId = '5d1e2f3a-4b5c-4d6e-8f70-81a2b3c4d5e6';
        harness.queries.set(
            'externalFirm.list',
            answer([{ id: externalFirmId, name: 'Hola Prime' }]),
        );
        harness.queries.set(
            'account.list',
            answer([
                account(ALPHA_ID, 'Alpha'),
                ledgerAccount(BRAVO_ID, 'Bravo', externalFirmId),
            ]),
        );
        render();
        const trigger = ariaLabelledSelect(container, 'Firm');
        await pickOption(trigger, 'Hola Prime');
        expect(container.textContent).toContain('Bravo');
        expect(container.textContent).not.toContain('Alpha');
    });

    it('filters to an account whose tag is the text all instead of clearing the filter, and clears it through the All option (F-58)', async () => {
        harness.queries.set(
            'account.list',
            answer([
                taggedAccount(ALPHA_ID, 'Alpha', ['all']),
                taggedAccount(BRAVO_ID, 'Bravo', ['swing']),
            ]),
        );
        render();
        const trigger = ariaLabelledSelect(container, 'Tag');
        await openListbox(trigger);
        expect(offeredOptionTexts()).toEqual(['All tags', 'all', 'swing']);
        await pickOption(trigger, 'all');
        expect(rowLabelsOf(container)).toEqual(['Alpha']);
        await pickOption(trigger, 'All tags');
        expect(rowLabelsOf(container).toSorted(byText)).toEqual([
            'Alpha',
            'Bravo',
        ]);
    });

    describe('the list rows and filters through the DOM (F-58)', () => {
        it('shows tags as badges and the notes as a clamped line on the row', () => {
            harness.queries.set(
                'account.list',
                answer([
                    {
                        ...account(ALPHA_ID, 'Alpha'),
                        notes: 'Check the payout on Monday',
                        tags: ['swing', 'apex'],
                    },
                    account(BRAVO_ID, 'Bravo'),
                ]),
            );
            render();
            const alphaRow = rowOf(container, 'Alpha');
            const bravoRow = rowOf(container, 'Bravo');
            const badges = [
                ...alphaRow.querySelectorAll('[data-slot="badge"], span'),
            ]
                .filter((badge) => badge.children.length === 0)
                .map((badge) => badge.textContent.trim())
                .filter((text) => text === 'swing' || text === 'apex');
            expect(badges.toSorted(byText)).toEqual(['apex', 'swing']);
            const notes = alphaRow.querySelector('p.line-clamp-2');
            expect(notes?.textContent).toBe('Check the payout on Monday');
            expect(bravoRow.querySelector('p.line-clamp-2')).toBeNull();
            expect(bravoRow.textContent).not.toContain('swing');
        });

        it('hides archived accounts until the archive switch is on, then shows them marked', () => {
            harness.queries.set(
                'account.list',
                answer([
                    account(ALPHA_ID, 'Alpha'),
                    {
                        ...account(BRAVO_ID, 'Bravo'),
                        archivedAt: new Date('2026-09-10T00:00:00Z'),
                    },
                ]),
            );
            render();
            expect(rowLabelsOf(container)).toEqual(['Alpha']);
            expect(archivedToggle(container).getAttribute('aria-pressed')).toBe(
                'false',
            );
            act(() => {
                archivedToggle(container).click();
            });
            expect(archivedToggle(container).getAttribute('aria-pressed')).toBe(
                'true',
            );
            expect(rowLabelsOf(container).toSorted(byText)).toEqual([
                'Alpha',
                'Bravo',
            ]);
            const bravoRow = rowOf(container, 'Bravo');
            expect(bravoRow.textContent).toContain('Archived');
        });

        it('filters by stage', async () => {
            harness.queries.set(
                'account.list',
                answer([
                    { ...account(ALPHA_ID, 'Alpha'), stage: AccountStage.Eval },
                    {
                        ...account(BRAVO_ID, 'Bravo'),
                        stage: AccountStage.Funded,
                    },
                ]),
            );
            render();
            await pickOption(ariaLabelledSelect(container, 'Stage'), 'Funded');
            expect(rowLabelsOf(container)).toEqual(['Bravo']);
        });

        it('filters by status', async () => {
            harness.queries.set(
                'account.list',
                answer([
                    account(ALPHA_ID, 'Alpha'),
                    {
                        ...account(BRAVO_ID, 'Bravo'),
                        status: AccountStatus.Busted,
                    },
                ]),
            );
            render();
            await pickOption(ariaLabelledSelect(container, 'Status'), 'Lost');
            expect(rowLabelsOf(container)).toEqual(['Bravo']);
        });

        it('filters by copy group and names the group on the row', async () => {
            const groupId = '7a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d';
            harness.queries.set(
                'copyGroup.list',
                answer([{ id: groupId, name: 'Morning group' }]),
            );
            harness.queries.set(
                'account.list',
                answer([
                    account(ALPHA_ID, 'Alpha'),
                    { ...account(BRAVO_ID, 'Bravo'), copyGroupId: groupId },
                ]),
            );
            render();
            await pickOption(
                ariaLabelledSelect(container, 'Copy group'),
                'Morning group',
            );
            expect(rowLabelsOf(container)).toEqual(['Bravo']);
            expect(rowOf(container, 'Bravo').textContent).toContain(
                'Morning group',
            );
        });
    });

    describe('the sorts through the DOM (F-58)', () => {
        const CHARLIE_ID = '9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a';

        function threeAccounts() {
            harness.queries.set(
                'account.list',
                answer([
                    account(ALPHA_ID, 'Alpha'),
                    account(BRAVO_ID, 'Bravo'),
                    account(CHARLIE_ID, 'Charlie'),
                ]),
            );
        }

        it('sorts by label A to Z and the exact reverse', () => {
            threeAccounts();
            render();
            clickColumnHeader(container, 'Account');
            expect(rowLabelsOf(container)).toEqual([
                'Alpha',
                'Bravo',
                'Charlie',
            ]);
            clickColumnHeader(container, 'Account');
            expect(rowLabelsOf(container)).toEqual([
                'Charlie',
                'Bravo',
                'Alpha',
            ]);
        });

        it('sorts by the balance as an amount, so $200 comes before $1,000, with a missing balance last', () => {
            threeAccounts();
            harness.queries.set(
                'snapshot.latestTwoForAll',
                answer([
                    snapshotOf(ALPHA_ID, 100_000),
                    snapshotOf(CHARLIE_ID, 20_000),
                ]),
            );
            render();
            clickColumnHeader(container, 'Balance');
            expect(rowLabelsOf(container)).toEqual([
                'Charlie',
                'Alpha',
                'Bravo',
            ]);
            clickColumnHeader(container, 'Balance');
            expect(rowLabelsOf(container)).toEqual([
                'Alpha',
                'Charlie',
                'Bravo',
            ]);
        });

        it('sorts by cushion with an unknown cushion last in both directions', () => {
            threeAccounts();
            harness.queries.set(
                'snapshot.latestTwoForAll',
                answer([
                    snapshotOf(ALPHA_ID, 5_200_000),
                    snapshotOf(CHARLIE_ID, 5_900_000),
                ]),
            );
            const boards: AccountListBoards = {
                cushion: {
                    rows: [
                        cushionRow(ALPHA_ID, 2000),
                        cushionRow(CHARLIE_ID, 9000),
                    ],
                    unavailable: [],
                },
                readiness: { notApplicable: [], rows: [] },
            };
            harness.values = { boards, columns: new Map(), notice: null };
            render();
            clickColumnHeader(container, 'Cushion');
            expect(rowLabelsOf(container)).toEqual([
                'Alpha',
                'Charlie',
                'Bravo',
            ]);
            clickColumnHeader(container, 'Cushion');
            expect(rowLabelsOf(container)).toEqual([
                'Charlie',
                'Alpha',
                'Bravo',
            ]);
        });

        it('lists accounts without a value by payout readiness, the most ready first', () => {
            threeAccounts();
            const asOf = '2026-09-24';
            const boards: AccountListBoards = {
                cushion: { rows: [], unavailable: [] },
                readiness: {
                    notApplicable: [],
                    rows: [
                        {
                            accountId: ALPHA_ID,
                            asOf,
                            kind: PayoutReadinessRowKind.Blocked,
                            pendingAmountCents: null,
                            reason: {
                                gate: PayoutGate.DayGateNotMet,
                                kind: PayoutBlockReasonKind.Gate,
                            },
                            wait: { basis: PayoutWaitBasis.NoClosedForm },
                        },
                        {
                            accountId: BRAVO_ID,
                            asOf,
                            firmMinimumNotice: null,
                            kind: PayoutReadinessRowKind.Eligible,
                            liveTriggerCoverage: LiveTriggerCoverage.NotChecked,
                            requestedAmountCents: usdCents(50_000),
                            traderReceivesCents: usdCents(40_000),
                        },
                        {
                            accountId: CHARLIE_ID,
                            asOf,
                            kind: PayoutReadinessRowKind.Blocked,
                            pendingAmountCents: null,
                            reason: {
                                gate: PayoutGate.DayGateNotMet,
                                kind: PayoutBlockReasonKind.Gate,
                            },
                            wait: {
                                basis: PayoutWaitBasis.QualifyingDays,
                                daysStillNeeded: 3,
                            },
                        },
                    ],
                },
            };
            harness.values = { boards, columns: new Map(), notice: null };
            render();
            expect(rowLabelsOf(container)).toEqual([
                'Bravo',
                'Charlie',
                'Alpha',
            ]);
        });
    });

    describe('the search and the reset of the table', () => {
        it('finds an account by a word in its notes or by its tag, and still sorts on the label alone', () => {
            harness.queries.set(
                'account.list',
                answer([
                    { ...account(ALPHA_ID, 'Alpha'), notes: 'zebra payout' },
                    taggedAccount(BRAVO_ID, 'Alpha 2', ['apex']),
                    ...otherAccounts(),
                ]),
            );
            render();
            clickColumnHeader(container, 'Account');
            expect(rowLabelsOf(container).slice(0, 2)).toEqual([
                'Alpha',
                'Alpha 2',
            ]);
            typeSearch(container, 'zebra');
            expect(rowLabelsOf(container)).toEqual(['Alpha']);
            typeSearch(container, 'apex');
            expect(rowLabelsOf(container)).toContain('Alpha 2');
        });

        it('finds an account by its label and by its firm', () => {
            const externalFirmId = '3c0f1a2b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
            harness.queries.set(
                'externalFirm.list',
                answer([{ id: externalFirmId, name: 'Hola Prime' }]),
            );
            harness.queries.set(
                'account.list',
                answer([
                    account(BRAVO_ID, 'Alpha'),
                    ledgerAccount(ALPHA_ID, 'Own', externalFirmId),
                    ...otherAccounts(),
                ]),
            );
            render();
            typeSearch(container, 'ALPH');
            expect(rowLabelsOf(container)).toEqual(['Alpha']);
            typeSearch(container, 'hola prime');
            expect(rowLabelsOf(container)).toEqual(['Own']);
        });

        it('keeps the filters and Reset on screen when nothing matches, and Reset brings the rows back', async () => {
            harness.queries.set(
                'account.list',
                answer([account(ALPHA_ID, 'Alpha')]),
            );
            render();
            expect(resetButton(container)?.disabled).toBe(true);
            await pickOption(ariaLabelledSelect(container, 'Status'), 'Lost');
            expect(container.textContent).toContain(
                'No account matches these filters.',
            );
            act(() => {
                resetButton(container)?.click();
            });
            expect(rowLabelsOf(container)).toEqual(['Alpha']);
        });
    });
});
