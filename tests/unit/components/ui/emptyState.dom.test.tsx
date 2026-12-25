import { Wallet } from 'lucide-react';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';

describe('the empty state', () => {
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

    it('shows its icon, title, sentence and button at one height', () => {
        render(
            <EmptyState
                action={<button type="button">Add one</button>}
                description="Add your first account."
                icon={Wallet}
                title="No accounts yet"
            />,
        );
        const empty = container.querySelector('[data-slot="empty"]');
        expect(empty?.classList.contains('min-h-40')).toBe(true);
        expect(container.querySelector('svg')).not.toBeNull();
        expect(empty?.textContent).toBe(
            'No accounts yetAdd your first account.Add one',
        );
    });

    it('is one line without an icon in a small card', () => {
        render(
            <EmptyState
                icon={Wallet}
                size={EmptyStateSize.Compact}
                title="No alerts"
            />,
        );
        const empty = container.querySelector('[data-slot="empty"]');
        expect(empty?.classList.contains('min-h-40')).toBe(false);
        expect(container.querySelector('svg')).toBeNull();
        expect(empty?.textContent).toBe('No alerts');
    });
});
