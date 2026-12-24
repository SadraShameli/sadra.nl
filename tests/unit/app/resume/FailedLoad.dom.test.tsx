import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const harness = vi.hoisted(() => {
    const idle = {
        mutation: () => ({
            isPending: false,
            mutate: vi.fn(),
            variables: undefined,
        }),
    };
    return {
        failed: {
            query: () => ({
                data: undefined,
                isError: true,
                isPending: false,
                refetch: vi.fn(),
            }),
        },
        idle,
    };
});

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { failed, idle } = harness;
    const documents = {
        addLanguage: idle,
        create: idle,
        delete: idle,
        deleteLanguage: idle,
        duplicate: idle,
        list: failed,
        update: idle,
    };
    return trpcDoubleReact({
        procedures: {
            queryClient: () => ({}),
            resume: { coverLetters: documents, cvs: documents },
        },
    });
});

const { CoverLetters } =
    await import('~/app/[locale]/(dashboard)/profile/resume/_components/CoverLetters');
const { CvList } =
    await import('~/app/[locale]/(dashboard)/profile/resume/_components/CvList');

const LISTS: readonly { readonly list: ReactNode; readonly noun: string }[] = [
    { list: <CoverLetters resumeName="sadra" />, noun: 'cover letters' },
    { list: <CvList resumeName="sadra" />, noun: 'CVs' },
];

describe('a resume list whose request failed', () => {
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
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it.each(LISTS)('says so for the $noun', ({ list, noun }) => {
        act(() => {
            root.render(list);
        });
        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            `Could not load ${noun}.Try again`,
        );
        expect(container.textContent).not.toContain('yet');
    });
});
