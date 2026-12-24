import { describe, expect, it, vi } from 'vitest';

import {
    deleteDocumentRowActions,
    type ResumeDocumentVersion,
} from '~/app/(app)/resume/_components/ResumeDocumentList';
import { ResumeLocale } from '~/lib/schemas/resume';

const ENGLISH: ResumeDocumentVersion = {
    id: 'cv-en',
    isReadable: true,
    locale: ResumeLocale.English,
    subtitle: null,
    title: 'Software Engineer',
};
const DUTCH: ResumeDocumentVersion = {
    ...ENGLISH,
    id: 'cv-nl',
    locale: ResumeLocale.Dutch,
};

describe('deleteDocumentRowActions', () => {
    it('deletes a document in one language with a single Delete', () => {
        const actions = deleteDocumentRowActions({
            noun: 'CV',
            onDelete: vi.fn(),
            onDeleteLanguage: vi.fn(),
            version: ENGLISH,
            versions: [ENGLISH],
        });

        expect(actions.map(({ label }) => label)).toEqual(['Delete']);
        expect(actions[0]?.confirm?.description).toBe(
            'The CV is removed for good.',
        );
    });

    it('deletes either the shown language or every language of a translated document', () => {
        const onDelete = vi.fn();
        const onDeleteLanguage = vi.fn();
        const actions = deleteDocumentRowActions({
            noun: 'CV',
            onDelete,
            onDeleteLanguage,
            version: DUTCH,
            versions: [ENGLISH, DUTCH],
        });

        expect(actions.map(({ label }) => label)).toEqual([
            'Delete Dutch version',
            'Delete',
        ]);
        expect(actions[1]?.confirm?.description).toBe(
            'Every language version of this CV is removed for good.',
        );
        actions[0]?.onSelect();
        expect(onDeleteLanguage).toHaveBeenCalledOnce();
        expect(onDelete).not.toHaveBeenCalled();
        actions[1]?.onSelect();
        expect(onDelete).toHaveBeenCalledOnce();
    });
});
