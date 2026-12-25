import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { routes } from '~/lib/site/routes';

const HOME_LINK = 'Go to the homepage';

describe('StatusScreen', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(code: StatusCode, retry?: () => void) {
        act(() => {
            root.render(
                <StatusScreen
                    code={code}
                    heading={{ before: 'Page', emphasis: 'not found.' }}
                    lead="Lead"
                    object={<span data-testid="object" />}
                    retry={retry}
                />,
            );
        });
    }

    function actionLabels(): (null | string)[] {
        return [...container.querySelectorAll('a, button')].map(
            (action) => action.textContent,
        );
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

    it.each([StatusCode.NotFound, StatusCode.ServerError])(
        'names error %s next to one heading, its object and only the way home',
        (code) => {
            render(code);

            const headings = container.querySelectorAll('h1');
            expect(headings).toHaveLength(1);
            expect(headings[0]?.textContent).toBe('Page not found.');
            expect(container.textContent).toContain(`Error ${code}`);
            expect(
                container.querySelector('[data-testid="object"]'),
            ).not.toBeNull();
            expect(actionLabels()).toEqual([HOME_LINK]);
            expect(container.querySelector('a')?.getAttribute('href')).toBe(
                routes.home,
            );
        },
    );

    it('puts Try again in front of the way home when the screen can retry', () => {
        const retry = vi.fn();
        render(StatusCode.ServerError, retry);

        expect(actionLabels()).toEqual(['Try again', HOME_LINK]);
        act(() => {
            container.querySelector('button')?.click();
        });
        expect(retry).toHaveBeenCalledOnce();
    });
});
