import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Toaster } from '~/components/ui/sonner';

async function show(run: () => unknown): Promise<void> {
    await act(async () => {
        run();
        await vi.advanceTimersByTimeAsync(400);
    });
}

function shown(): (null | string)[] {
    return [...document.querySelectorAll('[data-sonner-toast]')].map(
        (node) => node.querySelector('[data-title]')?.textContent ?? null,
    );
}

describe('Toaster', () => {
    let root: Root;

    async function render(isPhone: boolean): Promise<void> {
        vi.stubGlobal('matchMedia', () => ({
            addEventListener: vi.fn(),
            matches: isPhone,
            removeEventListener: vi.fn(),
        }));
        await act(async () => {
            root.render(<Toaster position="bottom-center" />);
            await Promise.resolve();
        });
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(async () => {
        await show(() => toast.dismiss());
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it('lets an error go when a field changes, and keeps a success', async () => {
        await render(false);
        await show(() => {
            toast.success('Saved');
            toast.error('Fix the marked fields');
        });
        expect(shown()).toHaveLength(2);
        await show(() =>
            document.body.dispatchEvent(new Event('input', { bubbles: true })),
        );
        await show(() => null);
        expect(shown()).toEqual(['Saved']);
    });

    it.each([
        [true, 'top'],
        [false, 'bottom'],
    ])('stands clear of a save bar (phone: %s)', async (isPhone, edge) => {
        await render(isPhone);
        await show(() => toast.error('Failed'));
        const list = document.querySelector<HTMLElement>(
            '[data-sonner-toaster]',
        );
        expect(list?.dataset.yPosition).toBe(edge);
        expect(list?.style.getPropertyValue('--offset-bottom')).toBe(
            isPhone ? '24px' : '88px',
        );
        expect(
            document
                .querySelector('[data-close-button]')
                ?.getAttribute('aria-label'),
        ).toBe('Close');
    });
});
