import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import {
    openRowActions,
    rowActionLabels,
} from '../../components/rowActionsMenu';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = { mutation: () => ({ isPending: false, mutate: vi.fn() }) };
    const documents = {
        addLanguage: idle,
        create: idle,
        delete: idle,
        deleteLanguage: idle,
        duplicate: idle,
        list: {
            query: () => ({
                data: [
                    {
                        id: 'group',
                        versions: [
                            {
                                body: null,
                                company: 'Acme',
                                document: null,
                                id: 'damaged',
                                locale: 'en',
                                title: 'Damaged',
                            },
                        ],
                    },
                ],
                isError: false,
                isPending: false,
            }),
        },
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

const LISTS: readonly [string, ReactNode][] = [
    ['cover letter', <CoverLetters key="letters" resumeName="sadra" />],
    ['CV', <CvList key="cvs" resumeName="sadra" />],
];

describe('a stored resume document that cannot be read', () => {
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

    it.each(LISTS)(
        'is listed as a %s that can only be deleted',
        (_noun, list) => {
            expect(Locale.English).toBe('en');
            act(() => {
                root.render(list);
            });
            expect(container.textContent).toContain('Damaged');
            expect(container.textContent).toContain(
                'The stored text could not be read',
            );
            openRowActions('Damaged');
            expect(rowActionLabels()).toEqual(['Delete']);
        },
    );
});
