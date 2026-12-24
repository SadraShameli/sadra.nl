import { describe, expect, it, vi } from 'vitest';

import {
    deleteDocumentRowActions,
    type ResumeDocumentVersion,
} from '~/app/[locale]/(dashboard)/profile/resume/_components/ResumeDocumentList';
import { StandardRowAction } from '~/components/RowActionsMenu';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { ResumePdfKind } from '~/lib/resume';

const TEXT = textIn(Locale.English, 'resume');
const WHOLE_DOCUMENT = { standard: StandardRowAction.Delete };

const ENGLISH: ResumeDocumentVersion = {
    id: 'cv-en',
    isReadable: true,
    locale: Locale.English,
    subtitle: null,
    title: 'Software Engineer',
};
const DUTCH: ResumeDocumentVersion = {
    ...ENGLISH,
    id: 'cv-nl',
    locale: Locale.Dutch,
};

describe('deleteDocumentRowActions', () => {
    it('deletes a document in one language with a single Delete', () => {
        const actions = deleteDocumentRowActions(TEXT, {
            kind: ResumePdfKind.Cv,
            onDelete: vi.fn(),
            onDeleteLanguage: vi.fn(),
            version: ENGLISH,
            versions: [ENGLISH],
        });

        expect(actions.map(({ label }) => label)).toEqual([WHOLE_DOCUMENT]);
        expect(actions[0]?.confirm?.description).toBe(
            'The CV is removed for good.',
        );
    });

    it('deletes either the shown language or every language of a translated document', () => {
        const onDelete = vi.fn();
        const onDeleteLanguage = vi.fn();
        const actions = deleteDocumentRowActions(TEXT, {
            kind: ResumePdfKind.Cv,
            onDelete,
            onDeleteLanguage,
            version: DUTCH,
            versions: [ENGLISH, DUTCH],
        });

        expect(actions.map(({ label }) => label)).toEqual([
            'Delete Dutch version',
            'Delete in every language',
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
