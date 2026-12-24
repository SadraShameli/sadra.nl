import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SectionError, SectionErrorScope } from '~/components/SectionError';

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

    function render(scope: SectionErrorScope, retry = vi.fn<() => void>()) {
        act(() => {
            root.render(
                <SectionError
                    error={PAGE_FAILURE}
                    retry={retry}
                    scope={scope}
                    section="The resume"
                />,
            );
        });
    }

    function pressTryAgain() {
        act(() => {
            [...container.querySelectorAll('button')]
                .find(({ textContent }) => textContent === 'Try again')
                ?.click();
        });
    }

    const isPowered = () =>
        container.querySelector<HTMLElement>('.object')?.dataset.powered;

    it.each([
        { headings: 1, mains: 1, scope: SectionErrorScope.Page },
        { headings: 1, mains: 0, scope: SectionErrorScope.Dashboard },
        { headings: 0, mains: 0, scope: SectionErrorScope.Panel },
    ])(
        'names the broken part, reports it and retries in the $scope scope',
        ({ headings, mains, scope }) => {
            const retry = vi.fn<() => void>();
            render(scope, retry);

            expect(container.textContent).toContain(
                'The resume could not load.',
            );
            expect(container.querySelectorAll('h1')).toHaveLength(headings);
            expect(container.querySelectorAll('main')).toHaveLength(mains);
            expect(container.querySelectorAll('[role="alert"]')).toHaveLength(
                scope === SectionErrorScope.Panel ? 1 : 0,
            );
            expect(sentry.captureException).toHaveBeenCalledExactlyOnceWith(
                PAGE_FAILURE,
            );

            pressTryAgain();
            expect(retry).toHaveBeenCalledOnce();
        },
    );

    it('throws the switch on for a retry and lets it trip again', () => {
        vi.useFakeTimers();
        render(SectionErrorScope.Page);
        expect(isPowered()).toBe('false');

        pressTryAgain();
        expect(isPowered()).toBe('true');

        act(() => {
            vi.runAllTimers();
        });
        expect(isPowered()).toBe('false');
        vi.useRealTimers();
    });
});
