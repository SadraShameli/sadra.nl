import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FunnelCard } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/FunnelCard';
import {
    type FunnelCardModel,
    FunnelCohortStage,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';

import { calculationNotesText } from './calculationNotes';

type FunnelRow = FunnelCardModel['rows'][number];

function model(overrides: Partial<FunnelCardModel> = {}): FunnelCardModel {
    return {
        biggestWeakness: 'pending',
        diagnosticIssues: [],
        disclosures: [],
        rows: [],
        stageDollars: [],
        unresolvedNote: null,
        untestedWeaknesses: [],
        weaknesses: [],
        ...overrides,
    };
}

function row(
    overrides: Partial<FunnelRow> & Pick<FunnelRow, 'firm' | 'key'>,
): FunnelRow {
    return {
        fees: '$0',
        firstPayout: '0',
        funded: '0',
        movedLive: '0',
        net: '$0',
        netPayouts: '$0',
        passed: '0',
        payoutRate: 'n/a',
        purchased: '0',
        sortValues: {
            fees: 0,
            firstPayout: 0,
            funded: 0,
            movedLive: 0,
            net: 0,
            netPayouts: 0,
            passed: 0,
            payoutRate: null,
            purchased: 0,
            structuralBusts: 0,
            unknownBusts: 0,
            withinPlanBusts: 0,
        },
        structuralBusts: '0',
        unknownBusts: '0',
        withinPlanBusts: '0',
        ...overrides,
    };
}

function stageCells(container: ParentNode): readonly (null | string)[] {
    return [
        ...(container
            .querySelectorAll(':scope table')[1]
            ?.querySelectorAll(':scope tbody td') ?? []),
    ].map((cell) => cell.textContent);
}

describe('FunnelCard', () => {
    let container: HTMLDivElement;
    let root: Root;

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

    it('shows the structural and within-plan bust counts per firm, with the disclosure (F-V20)', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        disclosures: [
                            'A bust counts as structural only when a rule violation is recorded against that account.',
                        ],
                        rows: [
                            row({
                                firm: 'Alpha Prop',
                                key: 'alpha',
                                structuralBusts: '3',
                                withinPlanBusts: '2',
                            }),
                        ],
                    })}
                />,
            );
        });
        expect(container.textContent).toContain('3');
        expect(container.textContent).toContain('2');
        expect(calculationNotesText(container)).toContain(
            'A bust counts as structural only when a rule violation is recorded against that account.',
        );
    });

    it('shows the unknown bust count per firm, alongside structural and within-plan (F-V20)', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [
                            row({
                                firm: 'Alpha Prop',
                                key: 'alpha',
                                structuralBusts: '1',
                                unknownBusts: '4',
                                withinPlanBusts: '2',
                            }),
                        ],
                    })}
                />,
            );
        });
        expect(container.textContent).toContain('4');
    });

    it('shows the biggest-weakness line beneath the table', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        biggestWeakness:
                            'Your weakest stage appears once the simulation is done.',
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                    })}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Your weakest stage appears once the simulation is done.',
        );
    });
    it('lists a biggest-weakness row per plan, naming the plan, the stage and its dollars per attempt and per month', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                        weaknesses: [
                            {
                                key: 'plan-a',
                                plan: 'Alpha Prop $50K',
                                text: 'Pass rate: -$12.00 per attempt, -$120.00 per month compared with the simulation.',
                            },
                            {
                                key: 'plan-b',
                                plan: 'Beta Prop $100K',
                                text: 'Payout rate: -$3.00 per attempt, -$30.00 per month compared with the simulation.',
                            },
                        ],
                    })}
                />,
            );
        });
        const items = [
            ...container.querySelectorAll(
                ':scope ul[aria-label="Weakest stage per plan"] li',
            ),
        ].map((item) => item.textContent);
        expect(items).toEqual([
            'Weakest stage, Alpha Prop $50K: Pass rate: -$12.00 per attempt, -$120.00 per month compared with the simulation.',
            'Weakest stage, Beta Prop $100K: Payout rate: -$3.00 per attempt, -$30.00 per month compared with the simulation.',
        ]);
    });

    it('shows no weakness row when none is beyond noise', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                    })}
                />,
            );
        });
        expect(
            container.querySelectorAll(
                ':scope ul[aria-label="Weakest stage per plan"]',
            ),
        ).toHaveLength(0);
    });

    it('shows three copies as raw and independent counts per stage', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [
                            row({
                                firm: 'Alpha Prop',
                                funded: '3 accounts, 1 separate',
                                key: 'alpha',
                                passed: '3 accounts, 1 separate',
                                purchased: '3 accounts, 1 separate',
                            }),
                        ],
                    })}
                />,
            );
        });
        expect(container.textContent).toContain('3 accounts, 1 separate');
    });

    it('shows one line per firm with the money of each stage, and a dash for a stage no account reached', () => {
        const dollars = {
            fees: '$450.00',
            net: '-$150.00',
            netPayouts: '$300.00',
            sortValues: { fees: 45_000, net: -15_000, netPayouts: 30_000 },
        };
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                        stageDollars: [
                            {
                                firm: 'Alpha Prop',
                                key: 'alpha',
                                stages: {
                                    [FunnelCohortStage.FirstPayout]: null,
                                    [FunnelCohortStage.Funded]: dollars,
                                    [FunnelCohortStage.MovedLive]: null,
                                    [FunnelCohortStage.Passed]: dollars,
                                    [FunnelCohortStage.Purchased]: dollars,
                                },
                            },
                        ],
                    })}
                />,
            );
        });
        expect(stageCells(container).slice(0, 3)).toEqual([
            '-$150.00',
            '-$150.00',
            '-$150.00',
        ]);
        expect(stageCells(container)[3]).toContain('No account got this far.');
        for (const [choice, amount] of [
            ['Spend', '$450.00'],
            ['Payouts', '$300.00'],
        ]) {
            const button = [
                ...container.querySelectorAll<HTMLElement>('[role="radio"]'),
            ].find((candidate) => candidate.textContent === choice);
            act(() => {
                button?.click();
            });
            expect(stageCells(container)[0]).toBe(amount);
        }
    });

    it('lists the untested stage gaps of every plan', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                        untestedWeaknesses: [
                            {
                                key: 'plan-a-payouts',
                                plan: 'Alpha Prop $50K',
                                text: 'Payouts per paid funded account: -$20.00 per attempt, -$40.00 per month compared with the simulation. This can be luck.',
                            },
                        ],
                    })}
                />,
            );
        });
        const items = [
            ...container.querySelectorAll(
                ':scope ul[aria-label="Can be luck"] li',
            ),
        ].map((item) => item.textContent);
        expect(items).toEqual([
            'Alpha Prop $50K: Payouts per paid funded account: -$20.00 per attempt, -$40.00 per month compared with the simulation. This can be luck.',
        ]);
    });

    it('says why the diagnostic could not run for a plan', () => {
        act(() => {
            root.render(
                <FunnelCard
                    model={model({
                        diagnosticIssues: [
                            {
                                key: 'plan-a',
                                plan: 'Alpha Prop $50K',
                                text: 'The funnel diagnostic could not be computed: a modeled or realized figure is outside its valid range.',
                            },
                        ],
                        rows: [row({ firm: 'Alpha Prop', key: 'alpha' })],
                    })}
                />,
            );
        });
        expect(container.textContent).toContain(
            'Alpha Prop $50K: The funnel diagnostic could not be computed',
        );
    });
});
