import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DashboardActions,
    DashboardPage,
    SaveBar,
    SegmentedSwitch,
    StatusBadge,
    StatusBadgeTone,
    StepList,
    StepRow,
} from '~/components/dashboard';
import { routes } from '~/lib/site/routes';

describe('the shared dashboard parts', () => {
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
        container.remove();
        vi.unstubAllGlobals();
    });

    function render(node: ReactNode) {
        act(() => {
            root.render(node);
        });
    }

    it('gives every page the same header, with actions from the page and from inside it', () => {
        render(
            <DashboardPage
                actions={<button type="button">Export</button>}
                backLink={{
                    href: routes.propCalculator.accounts.index,
                    label: 'All accounts',
                }}
                description="Every account you hold."
                title="Accounts"
            >
                <DashboardActions>
                    <button type="button">Add account</button>
                </DashboardActions>
            </DashboardPage>,
        );
        const header = container.querySelector('header');
        expect(header?.querySelector('h1')?.textContent).toBe('Accounts');
        expect(header?.querySelector('p')?.textContent).toBe(
            'Every account you hold.',
        );
        expect(header?.querySelector('a')?.textContent).toBe('All accounts');
        expect(
            [
                ...(header?.querySelectorAll(
                    ':scope [data-slot="page-actions"] button',
                ) ?? []),
            ].map((button) => button.textContent),
        ).toEqual(['Export', 'Add account']);
    });

    it('ends a save bar with Cancel and then the main button, and announces its note', () => {
        render(
            <SaveBar
                cancel={<button type="button">Cancel</button>}
                note="Unsaved changes"
                save={<button type="submit">Save</button>}
            />,
        );
        expect(
            [...container.querySelectorAll('button')].map(
                (button) => button.textContent,
            ),
        ).toEqual(['Cancel', 'Save']);
        expect(container.querySelector('[role="status"]')?.textContent).toBe(
            'Unsaved changes',
        );
        expect(
            container.querySelector('[data-slot="save-bar"]'),
        ).not.toBeNull();
    });

    it('joins the choices, reports a new one and never empties the choice', () => {
        const onValueChange = vi.fn();
        render(
            <SegmentedSwitch
                label="Unit"
                onValueChange={onValueChange}
                options={[
                    { label: 'kg', value: 'kg' },
                    { label: 'lb', value: 'lb' },
                ]}
                value="kg"
            />,
        );
        const [kilograms, pounds] = container.querySelectorAll('button');
        expect(kilograms?.dataset.state).toBe('on');
        expect(kilograms?.dataset.spacing).toBe('0');
        act(() => {
            kilograms?.click();
        });
        expect(onValueChange).not.toHaveBeenCalled();
        act(() => {
            pounds?.click();
        });
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith('lb');
    });

    it('starts without a choice when nothing was chosen yet', () => {
        render(
            <SegmentedSwitch
                label="Direction"
                onValueChange={vi.fn()}
                options={[
                    { label: 'Long', value: 'long' },
                    { label: 'Short', value: 'short' },
                ]}
                value={null}
            />,
        );
        expect(container.querySelector('[data-state="on"]')).toBeNull();
    });

    it('fills the badge of a failed status and only outlines a normal one', () => {
        render(
            <>
                <StatusBadge tone={StatusBadgeTone.Failed}>Busted</StatusBadge>
                <StatusBadge>Active</StatusBadge>
            </>,
        );
        const [failed, active] = container.querySelectorAll<HTMLElement>(
            '[data-slot="badge"]',
        );
        expect(failed?.dataset.variant).toBe('destructive');
        expect(failed?.classList.contains('bg-destructive')).toBe(true);
        expect(active?.dataset.variant).toBe('outline');
    });

    it('puts the button of a setup step under its text on the phone', () => {
        render(
            <StepList>
                <StepRow
                    action={<button type="button">Enter balances</button>}
                    detail="Enter the current balance."
                    icon={null}
                    title="Stages captured"
                />
            </StepList>,
        );
        expect(container.querySelector('li')?.textContent).toBe(
            'Stages capturedEnter the current balance.Enter balances',
        );
        expect(
            container.querySelector('button')?.parentElement?.className,
        ).toContain('max-md:col-start-2');
    });
});
