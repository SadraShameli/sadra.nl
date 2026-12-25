import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PositionSizeView } from '~/app/[locale]/(dashboard)/profile/prop-calculator/(tools)/position-size/PositionSizeView';
import { PositionSizeUrlParameter } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/positionSize/positionSizeUrlState';
import {
    DEFAULT_RULEBOOK,
    RiskDisplayUnit,
} from '~/lib/prop-calculator/advisor';
import { EconomicsDisclosure } from '~/lib/prop-calculator/economics';

import { ENGINE_TEXT } from '../../../stubs/engineText';
import { pickOption } from './accounts/pickOption';
import { statStripCaption, statStripValue } from './statStripValue';

const harness = vi.hoisted(() => ({
    query: '',
    rulebook: undefined as undefined | { display: { riskUnit: string } },
    session: null as null | { user: { id: string } },
}));

vi.mock('~/lib/auth/client', () => ({
    useSession: () => ({
        data: harness.session,
        error: null,
        isPending: false,
    }),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            propAccounts: {
                rulebook: {
                    get: { query: () => ({ data: harness.rulebook }) },
                },
            },
        },
    });
});

const NEAR_FRESH_EVAL_TEXT = ENGINE_TEXT.t(
    `economics.disclosure.${EconomicsDisclosure.NearFreshEvalApproximation}`,
);

function savedRulebook(riskUnit: RiskDisplayUnit) {
    return {
        ...DEFAULT_RULEBOOK,
        display: { ...DEFAULT_RULEBOOK.display, riskUnit },
    };
}

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams(harness.query),
}));

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPageHeading',
    () => ({
        ToolPageHeading: ({ ownQuery }: { ownQuery: string }) => (
            <div className="own-query-under-test" data-own-query={ownQuery} />
        ),
    }),
);

vi.mock(
    '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/FirmPlanPicker',
    () => ({
        default: ({
            firms,
            onPlanChange,
            plan,
        }: {
            firms: readonly { plans: readonly { retryFee: () => number }[] }[];
            onPlanChange: (plan: { retryFee: () => number }) => void;
            plan: { retryFee: () => number };
        }) => {
            const other = firms
                .flatMap((firm) => firm.plans)
                .find((candidate) => candidate.retryFee() !== plan.retryFee());
            return (
                <button
                    data-testid="switch-plan"
                    onClick={() => other !== undefined && onPlanChange(other)}
                    type="button"
                >
                    switch-plan
                </button>
            );
        },
    }),
);

beforeEach(() => {
    harness.rulebook = undefined;
    harness.session = null;
});

const FIX_TEXT = 'Correct the marked fields to see the position.';

function typeInto(input: HTMLInputElement, text: string) {
    act(() => {
        Reflect.set(HTMLInputElement.prototype, 'value', text, input);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('PositionSizeView', () => {
    let container: HTMLDivElement;
    let root: Root;

    function field(id: string): HTMLInputElement {
        const element = container.querySelector(`#${id}`);
        if (!(element instanceof HTMLInputElement)) {
            throw new TypeError(`no input #${id}`);
        }
        return element;
    }

    function ownQuery(): URLSearchParams {
        const heading = container.querySelector('.own-query-under-test');
        return new URLSearchParams(
            heading instanceof HTMLElement
                ? (heading.dataset.ownQuery ?? '')
                : '',
        );
    }

    function positionSection(): HTMLElement {
        const section = container.querySelector(
            'section[aria-labelledby="position-size-result-heading"]',
        );
        if (!(section instanceof HTMLElement)) {
            throw new TypeError('no position section');
        }
        return section;
    }

    function status(): string {
        return container.querySelector('[role="status"]')?.textContent ?? '';
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.query = `${PositionSizeUrlParameter.Risk}=475&${PositionSizeUrlParameter.Stop}=7.5`;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<PositionSizeView />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows the position for the entered risk and stop', () => {
        const text = positionSection().textContent;
        expect(text).toContain('3 NQ');
        expect(text).toContain('$25');
        expect(text).not.toContain(FIX_TEXT);
        expect(ownQuery().get(PositionSizeUrlParameter.Risk)).toBe('475');
    });

    it('shows an empty state instead of n/a tiles while the risk field is empty, and leaves the risk out of the share link', () => {
        typeInto(field('position-size-risk'), '');
        const text = positionSection().textContent;
        expect(text).toContain(FIX_TEXT);
        expect(text).not.toContain('3 NQ');
        expect(text).not.toContain('$25');
        expect(text).not.toContain('n/a');
        expect(
            positionSection().querySelector('[data-slot="empty"]')?.textContent,
        ).toContain(FIX_TEXT);
        expect(ownQuery().has(PositionSizeUrlParameter.Risk)).toBe(false);
        expect(ownQuery().get(PositionSizeUrlParameter.Stop)).toBe('7.5');
        expect(status()).toBe(FIX_TEXT);
    });

    it('shows no stale position while the stop is below the tick, and recovers on a valid stop', () => {
        typeInto(field('position-size-stop'), '0.1');
        expect(positionSection().textContent).toContain(FIX_TEXT);
        expect(positionSection().textContent).not.toContain('3 NQ');
        expect(ownQuery().has(PositionSizeUrlParameter.Stop)).toBe(false);
        typeInto(field('position-size-stop'), '5');
        const text = positionSection().textContent;
        expect(text).not.toContain(FIX_TEXT);
        expect(ownQuery().get(PositionSizeUrlParameter.Stop)).toBe('5');
    });

    it('announces one summary sentence through a status region, not the whole section', () => {
        expect(positionSection().hasAttribute('aria-live')).toBe(false);
        expect(container.querySelectorAll('[aria-live]')).toHaveLength(0);
        expect(container.querySelectorAll('[role="status"]')).toHaveLength(1);
        expect(status()).toBe(
            '3 NQ, $25 left over; the stop for the exact risk is 7.75 points, risking $465.',
        );
    });

    it('sets the position beside the trade inputs from lg and stacks every field pair on phone', () => {
        const layout = container.querySelector(
            '.app-prop-calculator__position-size',
        );
        expect(layout?.classList.contains('app-inputs-beside-results')).toBe(
            true,
        );
        const [inputs, results] = [...(layout?.children ?? [])];
        expect(inputs?.querySelector('#position-size-risk')).not.toBeNull();
        expect(results?.contains(positionSection())).toBe(true);
        for (const id of ['position-size-risk', 'position-size-retry-fee']) {
            const grid = field(id).closest('[data-slot="field-row"]');
            expect(grid?.classList.contains('grid-cols-1')).toBe(true);
            expect(grid?.classList.contains('md:grid-cols-2')).toBe(true);
        }
    });

    it('shows the retry fee field and an at-risk-if-busted line in the eval phase', () => {
        const retryFeeField = field('position-size-retry-fee');
        expect(retryFeeField.value).not.toBe('');
        expect(positionSection().textContent).toContain(
            'If you lose the account, a new attempt costs $590.',
        );
        typeInto(retryFeeField, '600');
        expect(positionSection().textContent).toContain('$600');
        expect(ownQuery().get(PositionSizeUrlParameter.RetryFee)).toBe('600');
    });

    it('resyncs the displayed retry fee after switching plans', () => {
        const before = field('position-size-retry-fee').value;
        act(() => {
            container
                .querySelector('[data-testid="switch-plan"]')
                ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        const after = field('position-size-retry-fee').value;
        expect(after).not.toBe('');
        expect(after).not.toBe(before);
        expect(after.replaceAll(',', '')).toBe(
            ownQuery().get(PositionSizeUrlParameter.RetryFee),
        );
    });

    it('keeps the position while only the retry fee is wrong, and leaves out what depends on it', () => {
        const retryFee = field('position-size-retry-fee');
        typeInto(retryFee, '');
        expect(retryFee.getAttribute('aria-invalid')).toBe('true');
        const text = positionSection().textContent;
        expect(text).toContain('3 NQ');
        expect(text).not.toContain(FIX_TEXT);
        expect(text).not.toContain('a new attempt costs');
        expect(ownQuery().has(PositionSizeUrlParameter.RetryFee)).toBe(false);
        act(() => {
            container
                .querySelector('[data-testid="switch-plan"]')
                ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        });
        expect(field('position-size-retry-fee').value).not.toBe('');
        expect(positionSection().textContent).toContain('a new attempt costs');
        expect(ownQuery().has(PositionSizeUrlParameter.RetryFee)).toBe(true);
    });

    function phaseSelect(): HTMLElement {
        const select = container.querySelector<HTMLElement>(
            '#position-size-phase',
        );
        if (select === null) throw new Error('no phase select');
        return select;
    }

    it('forgets a refused retry fee when the phase changes and back', async () => {
        const fee = field('position-size-retry-fee').value;
        typeInto(field('position-size-retry-fee'), 'abc');
        await pickOption(phaseSelect(), 'Funded');
        await pickOption(phaseSelect(), 'Eval');
        expect(field('position-size-retry-fee').value).toBe(fee);
        expect(
            field('position-size-retry-fee').getAttribute('aria-invalid'),
        ).toBeNull();
        expect(positionSection().textContent).toContain('a new attempt costs');
        expect(ownQuery().has(PositionSizeUrlParameter.RetryFee)).toBe(true);
    });

    it('marks every wrong field at once, each with its own message', () => {
        typeInto(field('position-size-risk'), '0');
        typeInto(field('position-size-stop'), '');
        typeInto(field('position-size-room'), '-5');
        for (const id of ['risk', 'stop', 'room']) {
            const input = field(`position-size-${id}`);
            expect(input.getAttribute('aria-invalid')).toBe('true');
            expect(
                container.querySelector(`#position-size-${id}-error`)
                    ?.textContent,
            ).toMatch(/^Enter /u);
        }
    });
});

describe('PositionSizeView in the funded phase', () => {
    let container: HTMLDivElement;
    let root: Root;

    function positionSection(): HTMLElement {
        const section = container.querySelector(
            'section[aria-labelledby="position-size-result-heading"]',
        );
        if (!(section instanceof HTMLElement)) {
            throw new TypeError('no position section');
        }
        return section;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.query = `${PositionSizeUrlParameter.Phase}=funded&${PositionSizeUrlParameter.Risk}=475&${PositionSizeUrlParameter.Stop}=7.5`;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<PositionSizeView />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('hides the retry fee field and the at-risk-if-busted line, the fee-equivalent heuristic is eval-only', () => {
        expect(container.querySelector('#position-size-retry-fee')).toBeNull();
        expect(positionSection().textContent).not.toContain(
            'If you lose the account, a new attempt costs $590.',
        );
    });
});

describe('PositionSizeView sibling instrument mismatch', () => {
    let container: HTMLDivElement;
    let root: Root;

    function positionSection(): HTMLElement {
        const section = container.querySelector(
            'section[aria-labelledby="position-size-result-heading"]',
        );
        if (!(section instanceof HTMLElement)) {
            throw new TypeError('no position section');
        }
        return section;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.query = `${PositionSizeUrlParameter.Instrument}=MNQ&${PositionSizeUrlParameter.Risk}=150&${PositionSizeUrlParameter.Stop}=7.5`;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<PositionSizeView />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('names the sibling instrument, its risk and the mismatch severity', () => {
        const text = positionSection().textContent;
        expect(text).toContain('NQ');
        expect(text).toContain('$1,500');
        expect(text).toContain('That is more than you want to risk.');
    });
});

describe('PositionSizeView risk display unit', () => {
    let container: HTMLDivElement;
    let root: Root;

    function positionSection(): HTMLElement {
        const section = container.querySelector(
            'section[aria-labelledby="position-size-result-heading"]',
        );
        if (!(section instanceof HTMLElement)) {
            throw new TypeError('no position section');
        }
        return section;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.query = `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5&${PositionSizeUrlParameter.Unit}=fee-equivalent`;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<PositionSizeView />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows the risk in the fee-equivalent unit chosen through the URL', () => {
        expect(statStripValue(positionSection(), 'Risk')?.textContent).not.toBe(
            '$450',
        );
        expect(statStripCaption(positionSection(), 'Risk')?.textContent).toBe(
            'In cost of a new attempt',
        );
    });
});

describe('PositionSizeView fee-equivalent label, saved unit and room left (PT-92)', () => {
    let container: HTMLDivElement;
    let root: Root;

    function positionSection(): HTMLElement {
        const section = container.querySelector(
            'section[aria-labelledby="position-size-result-heading"]',
        );
        if (!(section instanceof HTMLElement)) {
            throw new TypeError('no position section');
        }
        return section;
    }

    function ownQuery(): URLSearchParams {
        const heading = container.querySelector('.own-query-under-test');
        return new URLSearchParams(
            heading instanceof HTMLElement
                ? (heading.dataset.ownQuery ?? '')
                : '',
        );
    }

    function renderWith(query: string) {
        harness.query = query;
        act(() => {
            root.render(<PositionSizeView />);
        });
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

    it('prints the near-fresh-eval label on the card whenever a fee-equivalent figure shows', () => {
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5&${PositionSizeUrlParameter.Unit}=fee-equivalent`,
        );

        expect(positionSection().textContent).toContain(NEAR_FRESH_EVAL_TEXT);
    });

    it('prints no approximation label for account dollars', () => {
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5&${PositionSizeUrlParameter.Unit}=account-dollars`,
        );

        expect(positionSection().textContent).not.toContain(
            NEAR_FRESH_EVAL_TEXT,
        );
    });

    it('starts a signed-in user without a URL unit on the saved risk unit', () => {
        harness.session = { user: { id: 'user-1' } };
        harness.rulebook = savedRulebook(RiskDisplayUnit.FeeEquivalent);
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5`,
        );

        const text = positionSection().textContent;
        expect(text).toContain('In cost of a new attempt');
        expect(text).toContain(NEAR_FRESH_EVAL_TEXT);
        expect(ownQuery().has(PositionSizeUrlParameter.Unit)).toBe(false);
    });

    it.each([
        ['saved', RiskDisplayUnit.EvAtStake, ''],
        ['linked', null, `&${PositionSizeUrlParameter.Unit}=ev-at-stake`],
    ])(
        'shows dollars when the %s unit is the expected value, which this page does not know',
        (_source, saved, unitQuery) => {
            harness.session = { user: { id: 'user-1' } };
            harness.rulebook =
                saved === null ? undefined : savedRulebook(saved);
            renderWith(
                `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5${unitQuery}`,
            );

            expect(
                container.querySelector('#position-size-unit')?.textContent,
            ).toBe('Dollars');
            expect(statStripValue(positionSection(), 'Risk')).toBeUndefined();
            expect(positionSection().textContent).not.toContain(
                'expected value',
            );
        },
    );

    it('offers no unit without an eval, where a new attempt has no price', () => {
        renderWith(
            `${PositionSizeUrlParameter.Phase}=funded&${PositionSizeUrlParameter.Unit}=fee-equivalent`,
        );

        expect(container.querySelector('#position-size-unit')).toBeNull();
        expect(statStripValue(positionSection(), 'Risk')).toBeUndefined();
    });

    it('keeps the contracts in view in a bar under the fields', () => {
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5`,
        );
        const bar = container.querySelector<HTMLElement>(
            '[role="group"][aria-label="Position"]',
        );

        expect(bar?.className).toContain('sticky');
        expect(bar?.textContent).toContain('3 NQ');
    });

    it('lets the URL unit win over the saved unit', () => {
        harness.session = { user: { id: 'user-1' } };
        harness.rulebook = savedRulebook(RiskDisplayUnit.FeeEquivalent);
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5&${PositionSizeUrlParameter.Unit}=account-dollars`,
        );

        const text = positionSection().textContent;
        expect(statStripValue(positionSection(), 'Risk')).toBeUndefined();
        expect(text).not.toContain(NEAR_FRESH_EVAL_TEXT);
        expect(ownQuery().get(PositionSizeUrlParameter.Unit)).toBe(
            'account-dollars',
        );
    });

    it('ignores a saved unit when nobody is signed in', () => {
        harness.rulebook = savedRulebook(RiskDisplayUnit.FeeEquivalent);
        renderWith(
            `${PositionSizeUrlParameter.Risk}=450&${PositionSizeUrlParameter.Stop}=7.5`,
        );

        expect(positionSection().textContent).not.toContain(
            NEAR_FRESH_EVAL_TEXT,
        );
    });

    it('judges the sibling mismatch against a typed room left today and shares it', () => {
        renderWith(
            `${PositionSizeUrlParameter.Instrument}=MNQ&${PositionSizeUrlParameter.Risk}=150&${PositionSizeUrlParameter.Stop}=7.5`,
        );
        expect(positionSection().textContent).not.toContain(
            'That is more than you may still lose today.',
        );
        const room = container.querySelector('#position-size-room');
        if (!(room instanceof HTMLInputElement)) {
            throw new TypeError('no room field');
        }
        expect(
            container.querySelector('label[for="position-size-room"]')
                ?.textContent,
        ).toBe('Room left today ($) (optional)');
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', '300', room);
            room.dispatchEvent(new Event('input', { bubbles: true }));
        });

        expect(positionSection().textContent).toContain(
            'That is more than you may still lose today.',
        );
        expect(ownQuery().get(PositionSizeUrlParameter.Room)).toBe('300');
    });

    it('accepts a spent room of zero, judges against it and shares it', () => {
        renderWith(
            `${PositionSizeUrlParameter.Instrument}=MNQ&${PositionSizeUrlParameter.Risk}=150&${PositionSizeUrlParameter.Stop}=7.5`,
        );
        const room = container.querySelector('#position-size-room');
        if (!(room instanceof HTMLInputElement)) {
            throw new TypeError('no room field');
        }
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', '0', room);
            room.dispatchEvent(new Event('input', { bubbles: true }));
        });

        expect(positionSection().textContent).toContain(
            'You may still lose $0 today, less than the $15 of one MNQ contract. Do not take this trade.',
        );
        expect(positionSection().textContent).toContain('0 MNQ');
        expect(ownQuery().get(PositionSizeUrlParameter.Room)).toBe('0');
    });
});
