import { act, type MouseEvent, type ReactNode, type Ref } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DashboardCommandPalette } from '~/app/[locale]/(dashboard)/_components/DashboardCommandPalette';
import { dashboardGroupsFor } from '~/app/[locale]/(dashboard)/_components/navigationItems';
import {
    NavigationBlockerProvider,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { ROLE } from '~/lib/auth/roles';
import { routes } from '~/lib/site/routes';

const visited: string[] = [];
const router = vi.hoisted(() => ({ push: vi.fn<(href: string) => void>() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

vi.mock('next/link', () => ({
    default: ({
        children,
        href,
        onClick,
        onNavigate,
        ref,
    }: {
        readonly children: ReactNode;
        readonly href: string;
        readonly onClick?: (event: MouseEvent) => void;
        readonly onNavigate?: (event: { preventDefault: () => void }) => void;
        readonly ref?: Ref<HTMLAnchorElement>;
    }) => (
        <a
            href={href}
            onClick={(event: MouseEvent) => {
                onClick?.(event);
                event.preventDefault();
                const preventDefault = vi.fn<() => void>();
                onNavigate?.({ preventDefault });
                if (preventDefault.mock.calls.length === 0) visited.push(href);
            }}
            ref={ref}
        >
            {children}
        </a>
    ),
}));

class SilentResizeObserver {
    disconnect(): void {
        return;
    }

    observe(): void {
        return;
    }

    unobserve(): void {
        return;
    }
}

async function answer(label: string): Promise<void> {
    const button = [
        ...document.querySelectorAll<HTMLElement>(
            '[role="alertdialog"] button',
        ),
    ].find((node) => node.textContent === label);
    if (button === undefined) throw new TypeError(`no ${label} button`);
    await act(async () => {
        button.click();
        await Promise.resolve();
    });
}

async function chooseWorkouts(): Promise<void> {
    const option = [
        ...document.querySelectorAll<HTMLElement>('[cmdk-item]'),
    ].find((node) => node.textContent === 'Manage workoutsLifting tracker');
    if (option === undefined) throw new TypeError('no workouts option');
    await act(async () => {
        option.click();
        await Promise.resolve();
    });
}

function Unsaved({ isUnsaved }: { readonly isUnsaved: boolean }) {
    useBlockNavigationWhile(isUnsaved);
    return null;
}

describe('DashboardCommandPalette', () => {
    let container: HTMLDivElement;
    let root: Root;
    const onOpenChange = vi.fn<(isOpen: boolean) => void>();

    async function render(isUnsaved: boolean): Promise<void> {
        await act(async () => {
            root.render(
                <NavigationBlockerProvider>
                    <Unsaved isUnsaved={isUnsaved} />
                    <DashboardCommandPalette
                        groups={dashboardGroupsFor(ROLE.USER)}
                        isOpen
                        onOpenChange={onOpenChange}
                    />
                </NavigationBlockerProvider>,
            );
            await Promise.resolve();
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('ResizeObserver', SilentResizeObserver);
        Element.prototype.scrollIntoView = vi.fn<() => void>();
        visited.length = 0;
        onOpenChange.mockClear();
        router.push.mockClear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    it('opens the chosen page once and closes', async () => {
        await render(false);
        await chooseWorkouts();
        expect(visited).toEqual([routes.profile.workouts]);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('stays put when the user cancels, without asking again', async () => {
        await render(true);
        await chooseWorkouts();
        expect(visited).toEqual([]);
        expect(document.body.textContent).toContain('Discard your changes?');
        await answer('Keep editing');
        expect(document.body.textContent).not.toContain(
            'Discard your changes?',
        );
        expect(router.push).not.toHaveBeenCalled();
    });

    it('leaves once when the user confirms', async () => {
        await render(true);
        await chooseWorkouts();
        await answer('Discard');
        expect(router.push).toHaveBeenCalledExactlyOnceWith(
            routes.profile.workouts,
        );
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('names the first page of a tool once, and the tool behind its other pages', async () => {
        await render(false);
        const options = [...document.querySelectorAll('[cmdk-item]')].map(
            (node) => node.textContent,
        );
        expect(options).toContain('Prop accounts');
        expect(options).toContain('LedgerProp accounts');
        expect(options).toContain('TodayLifting tracker');
        expect(options).not.toContain('Lifting tracker');
    });
});
