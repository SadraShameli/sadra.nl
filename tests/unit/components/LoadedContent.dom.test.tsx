import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LoadedContent, LoadNotice } from '~/components/LoadedContent';

function failed(data: unknown) {
    return { data, isError: true, refetch: vi.fn(() => Promise.resolve()) };
}

describe('LoadedContent', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(node: ReactNode) {
        act(() => {
            root.render(node);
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
        container.remove();
        vi.unstubAllGlobals();
    });

    it('hides the content of a request that never loaded', () => {
        render(
            <LoadedContent noun="goals" query={failed(undefined)}>
                No goals yet
            </LoadedContent>,
        );
        expect(container.textContent).toBe('Could not load goals.Try again');
    });

    it('keeps loaded content below the notice of a failed refresh', () => {
        render(
            <LoadedContent noun="goals" query={failed([])}>
                No goals yet
            </LoadedContent>,
        );
        expect(container.textContent).toBe(
            'Could not refresh goals.Try againNo goals yet',
        );
    });

    it('is silent beside a request that worked', () => {
        render(
            <LoadNotice
                noun="goals"
                query={{ ...failed([]), isError: false }}
            />,
        );
        expect(container.textContent).toBe('');
    });

    it('asks again on retry', () => {
        const query = failed(undefined);
        render(<LoadNotice noun="goals" query={query} />);
        act(() => {
            container.querySelector('button')?.click();
        });
        expect(query.refetch).toHaveBeenCalledOnce();
    });
});
