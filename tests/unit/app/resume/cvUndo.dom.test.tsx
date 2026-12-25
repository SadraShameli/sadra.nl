import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CvEditor } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/CvEditor';
import { EMPTY_CV_ENTRY } from '~/app/[locale]/(dashboard)/profile/resume/_components/cvEditor/cvPaths';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { Locale } from '~/lib/i18n/Locale';
import { type CvInput, CvSectionKind } from '~/lib/schemas/resume';
import { plainRichTextDocument } from '~/lib/schemas/richText';

type Move = (event: { activeIndex: number; overIndex: number }) => void;

const harness = vi.hoisted(() => ({
    moves: [] as unknown[],
    saved: [] as unknown[],
}));

vi.mock('sonner', () => ({
    toast: Object.assign(vi.fn(), {
        dismiss: vi.fn(),
        error: vi.fn(),
        success: vi.fn(),
    }),
}));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock('~/components/ui/sortable', () => {
    const Plain = ({ children }: { readonly children: ReactNode }) => children;
    return {
        Sortable: ({
            children,
            onMove,
        }: {
            readonly children: ReactNode;
            readonly onMove: Move;
        }) => {
            harness.moves.push(onMove);
            return children;
        },
        SortableContent: Plain,
        SortableItem: Plain,
        SortableItemHandle: Plain,
    };
});
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            queryClient: () => ({}),
            resume: {
                cvs: {
                    create: {
                        mutation: () => ({ isPending: false, mutate: vi.fn() }),
                    },
                    update: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.saved.push(input);
                            },
                        }),
                    },
                },
            },
        },
    });
});

const INITIAL: CvInput = {
    document: {
        headline: 'Developer',
        sections: [
            {
                entries: [
                    { ...EMPTY_CV_ENTRY, title: 'First' },
                    { ...EMPTY_CV_ENTRY, title: 'Second' },
                ],
                id: 'experience',
                kind: CvSectionKind.Entries,
                title: 'Experience',
            },
        ],
        summary: plainRichTextDocument(''),
    },
    locale: Locale.English,
    title: 'CV',
};

async function click(name: string) {
    const button = [...document.querySelectorAll('button')].find(
        (element) =>
            (element.getAttribute('aria-label') ??
                element.textContent.trim()) === name,
    );
    if (button === undefined) throw new Error(`no ${name} button`);
    await act(async () => {
        button.click();
        await Promise.resolve();
    });
}

describe('the undo of a removed part of a CV', () => {
    let root: Root;

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.clearAllMocks();
        harness.moves.length = 0;
        harness.saved.length = 0;
        const container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        await act(async () => {
            root.render(
                <NavigationBlockerProvider>
                    <CvEditor
                        cvId="cv"
                        initial={INITIAL}
                        languageOptions={[]}
                    />
                </NavigationBlockerProvider>,
            );
            await Promise.resolve();
        });
        await click('Remove Entry 1');
        expect(toast).toHaveBeenCalledOnce();
        expect(toast.dismiss).not.toHaveBeenCalled();
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('goes away when the changes are cancelled', async () => {
        await click('Cancel');
        await click('Discard');
        expect(toast.dismiss).toHaveBeenCalledWith('cv-removal');
    });

    it('goes away when the CV is saved', async () => {
        await act(async () => {
            document.querySelector('form')?.requestSubmit();
            await Promise.resolve();
        });
        await vi.waitFor(() => expect(harness.saved).toHaveLength(1));
        expect(toast.dismiss).toHaveBeenCalledWith('cv-removal');
    });

    it('goes away when a list is put in another order', () => {
        const move = harness.moves.at(-1) as Move;
        act(() => move({ activeIndex: 0, overIndex: 0 }));
        expect(toast.dismiss).toHaveBeenCalledWith('cv-removal');
    });
});
