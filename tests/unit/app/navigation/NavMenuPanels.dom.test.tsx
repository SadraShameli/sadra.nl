import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DesktopMenuPanel } from '~/app/[locale]/(app)/_components/navigation/NavMenuPanels';
import { NAV_MENUS } from '~/app/[locale]/(app)/_components/navigation/siteNavigation';

import { navigationLabel } from '../navigationLabel';

describe('the desktop navbar menu panels', () => {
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

    it.each(
        NAV_MENUS.map(
            (menu) => [navigationLabel(menu.labelKey), menu] as const,
        ),
    )(
        'keeps the %s panel within the viewport and scrolls it when it is taller',
        (_, menu) => {
            act(() => {
                root.render(<DesktopMenuPanel extra={null} menu={menu} />);
            });
            const panel = container.firstElementChild;
            expect(panel?.classList.contains('overflow-y-auto')).toBe(true);
            expect(panel?.classList.contains('overflow-x-hidden')).toBe(true);
            expect(panel?.classList.contains('max-h-[calc(100svh-7rem)]')).toBe(
                true,
            );
        },
    );
});
