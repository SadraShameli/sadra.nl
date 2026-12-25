import { act, type ReactNode, type Ref } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    BlockableLink,
    NavigationBlockerMissingError,
    NavigationBlockerProvider,
    useBlockNavigationWhile,
} from '~/components/NavigationBlocker';
import { type LinkProperties } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';

interface Mounted {
    readonly container: HTMLDivElement;
    readonly root: Root;
}

interface NavigateEvent {
    defaultPrevented: boolean;
    preventDefault: () => void;
}

const navigation = vi.hoisted(() => {
    const events: NavigateEvent[] = [];
    return { events };
});

vi.mock('next/link', () => ({
    default: ({
        children,
        onNavigate,
        ref,
    }: {
        children: ReactNode;
        onNavigate?: (event: NavigateEvent) => void;
        ref?: Ref<HTMLButtonElement>;
    }) => (
        <button
            data-testid="leave-link"
            onClick={() => {
                const event: NavigateEvent = {
                    defaultPrevented: false,
                    preventDefault() {
                        event.defaultPrevented = true;
                    },
                };
                onNavigate?.(event);
                navigation.events.push(event);
            }}
            ref={ref}
            type="button"
        >
            {children}
        </button>
    ),
}));

const router = vi.hoisted(() => ({ push: vi.fn<(href: string) => void>() }));

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const mounted: Mounted[] = [];

function answerDialog(label: string): void {
    const button = [...(leaveDialog()?.querySelectorAll('button') ?? [])].find(
        (candidate) => candidate.textContent === label,
    );
    act(() => {
        button?.click();
    });
}

function clickLeave(): NavigateEvent | undefined {
    act(() => {
        document
            .querySelector<HTMLButtonElement>('[data-testid="leave-link"]')
            ?.click();
    });
    return navigation.events.at(-1);
}

function Editor({ isUnsaved }: { readonly isUnsaved: boolean }) {
    useBlockNavigationWhile(isUnsaved);
    return (
        <BlockableLink href={routes.tradeChecklist.index}>Leave</BlockableLink>
    );
}

function isUnloadPrevented(): boolean {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
}

function leaveDialog(): HTMLElement | null {
    return document.querySelector('[role="alertdialog"]');
}

function mount(): Root {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    mounted.push({ container, root });
    return root;
}

function renderInProvider(root: Root, node: ReactNode): void {
    act(() => {
        root.render(
            <NavigationBlockerProvider>{node}</NavigationBlockerProvider>,
        );
    });
}

function SectionEditor({ href }: Pick<LinkProperties, 'href'>) {
    useBlockNavigationWhile(true);
    return <BlockableLink href={href}>Leave</BlockableLink>;
}

function traverse({ cancelable = true, type = 'traverse' } = {}) {
    const event = Object.assign(new Event('navigate', { cancelable }), {
        destination: { key: 'earlier-entry' },
        hashChange: false,
        navigationType: type,
    });
    act(() => {
        window.navigation.dispatchEvent(event);
    });
    return event;
}

describe('NavigationBlocker', () => {
    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        navigation.events.length = 0;
        router.push.mockClear();
    });

    afterEach(() => {
        for (const { container, root } of mounted.splice(0)) {
            act(() => root.unmount());
            container.remove();
        }
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    describe('the Back and Forward buttons', () => {
        const traverseTo = vi.fn(() => ({
            committed: Promise.resolve(),
            finished: Promise.resolve(),
        }));

        beforeEach(() => {
            traverseTo.mockClear();
            vi.stubGlobal(
                'navigation',
                Object.assign(new EventTarget(), { traverseTo }),
            );
        });

        it('stay on the page until leaving is confirmed, then go where they pointed', () => {
            renderInProvider(mount(), <Editor isUnsaved />);
            expect(traverse().defaultPrevented).toBe(true);
            answerDialog('Keep editing');
            expect(leaveDialog()).toBeNull();
            expect(traverseTo).not.toHaveBeenCalled();

            traverse();
            traverseTo.mockImplementationOnce(() => {
                expect(traverse().defaultPrevented).toBe(false);
                return {
                    committed: Promise.resolve(),
                    finished: Promise.resolve(),
                };
            });
            answerDialog('Discard');
            expect(traverseTo).toHaveBeenCalledExactlyOnceWith('earlier-entry');
        });

        it('are left alone without unsaved changes, and when the browser does not let a page hold them', () => {
            const root = mount();
            renderInProvider(root, <Editor isUnsaved={false} />);
            expect(traverse().defaultPrevented).toBe(false);
            renderInProvider(root, <Editor isUnsaved />);
            traverse({ cancelable: false });
            expect(leaveDialog()).toBeNull();
            expect(traverse({ type: 'push' }).defaultPrevented).toBe(false);
        });

        it('change nothing in a browser without the Navigation API', () => {
            Reflect.deleteProperty(globalThis, 'navigation');
            renderInProvider(mount(), <Editor isUnsaved />);
            expect(isUnloadPrevented()).toBe(true);
        });
    });

    it('hands its element to a parent that needs it, like a tooltip', () => {
        const received = vi.fn<(element: HTMLAnchorElement | null) => void>();
        renderInProvider(
            mount(),
            <BlockableLink href={routes.home} ref={received}>
                Leave
            </BlockableLink>,
        );
        expect(received).toHaveBeenCalledWith(
            document.querySelector('[data-testid="leave-link"]'),
        );
    });

    it('lets a link navigate while the form is clean, without asking', () => {
        renderInProvider(mount(), <Editor isUnsaved={false} />);
        expect(clickLeave()?.defaultPrevented).toBe(false);
        expect(leaveDialog()).toBeNull();
        expect(isUnloadPrevented()).toBe(false);
    });

    it('cancels the navigation when the user declines to leave unsaved changes', () => {
        renderInProvider(mount(), <Editor isUnsaved />);
        expect(clickLeave()?.defaultPrevented).toBe(true);
        expect(leaveDialog()).not.toBeNull();
        answerDialog('Keep editing');
        expect(leaveDialog()).toBeNull();
        expect(router.push).not.toHaveBeenCalled();
    });

    it('navigates when the user confirms leaving unsaved changes', () => {
        renderInProvider(mount(), <Editor isUnsaved />);
        expect(clickLeave()?.defaultPrevented).toBe(true);
        answerDialog('Discard');
        expect(router.push).toHaveBeenCalledExactlyOnceWith(
            routes.tradeChecklist.index,
        );
    });

    it('leaves for the section a link names, not only its page', () => {
        renderInProvider(
            mount(),
            <SectionEditor href={{ hash: 'about', pathname: routes.home }} />,
        );
        clickLeave();
        answerDialog('Discard');
        expect(router.push).toHaveBeenCalledExactlyOnceWith('/#about');
    });

    it('names the page without its language when a link only adds a section', () => {
        window.history.replaceState(null, '', '/nl/contact?from=footer');
        renderInProvider(mount(), <SectionEditor href={{ hash: 'form' }} />);
        clickLeave();
        answerDialog('Discard');
        expect(router.push).toHaveBeenCalledExactlyOnceWith('/contact#form');
        window.history.replaceState(null, '', '/');
    });

    it('still asks after the link itself is gone, as in a closing menu', () => {
        const root = mount();
        renderInProvider(root, <Editor isUnsaved />);
        clickLeave();
        renderInProvider(root, null);
        expect(leaveDialog()).not.toBeNull();
        answerDialog('Discard');
        expect(router.push).toHaveBeenCalledExactlyOnceWith(
            routes.tradeChecklist.index,
        );
    });

    it('warns before unloading the page only while unsaved', () => {
        const root = mount();
        renderInProvider(root, <Editor isUnsaved />);
        expect(isUnloadPrevented()).toBe(true);
        renderInProvider(root, <Editor isUnsaved={false} />);
        expect(isUnloadPrevented()).toBe(false);
    });

    it('stops blocking once the editor unmounts', () => {
        const root = mount();
        renderInProvider(root, <Editor isUnsaved />);
        renderInProvider(
            root,
            <BlockableLink href={routes.tradeChecklist.index}>
                Leave
            </BlockableLink>,
        );
        expect(clickLeave()?.defaultPrevented).toBe(false);
        expect(leaveDialog()).toBeNull();
        expect(isUnloadPrevented()).toBe(false);
    });

    it('fails loud outside its provider', () => {
        vi.spyOn(console, 'error').mockImplementation(vi.fn());
        const root = mount();
        expect(() => {
            act(() => {
                root.render(<Editor isUnsaved={false} />);
            });
        }).toThrow(NavigationBlockerMissingError);
    });
});
