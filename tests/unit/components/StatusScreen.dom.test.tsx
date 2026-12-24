import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StatusCode, StatusScreen } from '~/components/StatusScreen';
import { siteTools } from '~/lib/site/content';
import { routes } from '~/lib/site/routes';

import { navigationLabel } from '../app/navigationLabel';

const QUICK_LINKS = [
    ['Home', routes.home],
    ...siteTools.map((tool) => [navigationLabel(tool.titleKey), tool.href]),
];

describe('StatusScreen', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(code: StatusCode, retry?: () => void) {
        act(() => {
            root.render(
                <StatusScreen
                    code={code}
                    lead="Lead"
                    retry={retry}
                    title="Title"
                />,
            );
        });
    }

    function mark(): null | string | undefined {
        return container.querySelector('[data-slot="empty-icon"]')?.textContent;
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
        'shows %s as the mark above one heading and the same quick links',
        (code) => {
            render(code);

            expect(mark()).toBe(String(code));
            expect(container.querySelectorAll('h1')).toHaveLength(1);
            expect(
                [...container.querySelectorAll('a')].map((link) => [
                    link.textContent,
                    link.getAttribute('href'),
                ]),
            ).toEqual(QUICK_LINKS);
            expect(container.querySelector('button')).toBeNull();
        },
    );

    it('puts Try again in front of the quick links when the screen can retry', () => {
        const retry = vi.fn();
        render(StatusCode.ServerError, retry);

        expect(actionLabels()).toEqual([
            'Try again',
            ...QUICK_LINKS.map(([label]) => label),
        ]);
        act(() => {
            container.querySelector('button')?.click();
        });
        expect(retry).toHaveBeenCalledOnce();
    });
});
