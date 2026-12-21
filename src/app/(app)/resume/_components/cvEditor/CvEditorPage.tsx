import { RESUME_EDITOR_FORMAT } from '~/app/(app)/resume/_components/resumeEditorFormat';
import { CapsulePage } from '~/components/CapsulePage';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { type CvInput } from '~/lib/schemas/resume';

import { CvEditor } from './CvEditor';

export function CvEditorPage({
    cvId,
    initial,
    title,
}: {
    cvId: null | string;
    initial: CvInput;
    title: string;
}) {
    const lead =
        cvId === null
            ? undefined
            : `${RESUME_EDITOR_FORMAT.languageName(initial.locale)} version`;
    return (
        <PageTransition>
            <CapsulePage>
                <PageHeader lead={lead} title={title} />
                <CvEditor
                    cvId={cvId}
                    initial={initial}
                    languageOptions={RESUME_EDITOR_FORMAT.languageOptions()}
                />
            </CapsulePage>
        </PageTransition>
    );
}
