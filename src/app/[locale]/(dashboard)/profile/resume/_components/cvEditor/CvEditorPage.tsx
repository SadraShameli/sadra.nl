import { type ReactNode } from 'react';

import { resumeEditorFormat } from '~/app/[locale]/(dashboard)/profile/resume/_components/resumeEditorFormat';
import { DashboardPage } from '~/components/dashboard';
import { PendingPage } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { serverText } from '~/lib/i18n/serverText';
import { type CvInput } from '~/lib/schemas/resume';

import { CvEditor } from './CvEditor';
import { emptyCv } from './emptyCv';
import { PendingCvEditor } from './PendingCvEditor';

export async function CvEditorPage({
    cvId,
    initial,
    lead,
    title,
}: {
    readonly cvId: null | string;
    readonly initial: CvInput;
    readonly lead?: ReactNode;
    readonly title: ReactNode;
}) {
    const { format: siteFormat } = await serverText('resume.editor');
    const { format } = resumeEditorFormat(siteFormat.locale);
    return (
        <DashboardPage description={lead} title={title}>
            <CvEditor
                cvId={cvId}
                initial={initial}
                languageOptions={format.languageOptions()}
            />
        </DashboardPage>
    );
}

export async function PendingCvEditorPage({
    newTitle,
}: {
    readonly newTitle?: string;
}) {
    const {
        format: { locale },
    } = await serverText('resume.editor');
    const isNew = newTitle !== undefined;
    return (
        <PendingPage>
            <DashboardPage
                description={isNew ? null : <SkeletonText className="w-28" />}
                title={newTitle ?? <SkeletonText className="w-64" />}
            >
                <PendingCvEditor initial={emptyCv(locale)} isNew={isNew} />
            </DashboardPage>
        </PendingPage>
    );
}
