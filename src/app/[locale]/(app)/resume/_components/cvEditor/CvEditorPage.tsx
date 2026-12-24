import { resumeEditorFormat } from '~/app/[locale]/(app)/resume/_components/resumeEditorFormat';
import { CapsulePage } from '~/components/CapsulePage';
import { PageHeader } from '~/components/PageHeader';
import { PageTransition } from '~/components/PageTransition';
import { serverText } from '~/lib/i18n/serverText';
import { type CvInput } from '~/lib/schemas/resume';

import { CvEditor } from './CvEditor';

export async function CvEditorPage({
    cvId,
    initial,
    title,
}: {
    cvId: null | string;
    initial: CvInput;
    title: string;
}) {
    const { format: siteFormat, t } = await serverText('resume.editor');
    const { format } = resumeEditorFormat(siteFormat.locale);
    const lead =
        cvId === null
            ? undefined
            : t('version', {
                  language: format.languageName(initial.locale),
              });
    return (
        <PageTransition>
            <CapsulePage>
                <PageHeader lead={lead} title={title} />
                <CvEditor
                    cvId={cvId}
                    initial={initial}
                    languageOptions={format.languageOptions()}
                />
            </CapsulePage>
        </PageTransition>
    );
}
