import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SectionError } from '~/components/SectionError';

const sentry = vi.hoisted(() => ({ captureException: vi.fn() }));

vi.mock('@sentry/nextjs', () => sentry);

const PAGE_FAILURE = new Error('The resume query failed.');

describe('SectionError', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        sentry.captureException.mockClear();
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

    it('fills the page with one heading, reports the error and retries on request', () => {
        const retry = vi.fn();
        act(() => {
            root.render(
                <SectionError
                    error={PAGE_FAILURE}
                    retry={retry}
                    section="The resume"
                />,
            );
        });

        const headings = container.querySelectorAll('h1');
        expect(headings).toHaveLength(1);
        expect(headings[0]?.textContent).toBe('The resume could not load');
        expect(container.querySelector('main')).not.toBeNull();
        expect(
            container.querySelector('[data-slot="empty-media"]')?.textContent,
        ).toBe('500');
        expect(sentry.captureException).toHaveBeenCalledWith(PAGE_FAILURE);

        const button = [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent === 'Try again',
        );
        act(() => {
            button?.click();
        });
        expect(retry).toHaveBeenCalledOnce();
    });
});
